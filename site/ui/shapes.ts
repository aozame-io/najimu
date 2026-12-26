/**
 * 部品の型を、構文だけで読む。TypeScript のコンパイラーは使わないので、props の表に要る形
 * （オブジェクト、`&`、`|`、`Omit` や `Pick`、ジェネリクス、`typeof` の候補）だけを自分でたどる。
 * 外のパッケージ（react など）の型は読まない。読めない形に当たったら、表から黙って落とさずにエラーにする。
 */
import type { Node } from 'oxc-parser';

import { fail, find, isNode, nameOf, type Place, textOf } from './source';

export type Member = { name: string; optional: boolean; places: Place[] };

/** 型の名前が指すもの。型引数なら、渡された型 */
export function targetOf(at: Place): Place | undefined {
  if (at.node.type !== 'TSTypeReference' || at.node.typeName.type !== 'Identifier')
    return undefined;
  const { name } = at.node.typeName;
  const given = at.names.get(name);
  if (given !== undefined) return given;
  const found = find(at.source, name);
  if (found === undefined || !('typeParameters' in found.node)) return found;
  const passed = at.node.typeArguments?.params ?? [];
  const names = (found.node.typeParameters?.params ?? []).flatMap((parameter, i) => {
    if (!isNode(parameter)) return [];
    const node = passed[i];
    if (node !== undefined) return [[parameter.name.name, { ...at, node }] as const];
    return parameter.default === null
      ? []
      : [[parameter.name.name, { ...found, node: parameter.default }] as const];
  });
  return { ...found, names: new Map(names) };
}

/** 型の別名なら、もとの書き方 */
export const writtenOf = (at: Place): Place | undefined => {
  const target = targetOf(at);
  return target?.node.type === 'TSTypeAliasDeclaration'
    ? { ...target, node: target.node.typeAnnotation }
    : undefined;
};

/** props に書いてある型 */
export const typeOf = (place: Place): Place | undefined =>
  place.node.type === 'TSPropertySignature' && place.node.typeAnnotation !== null
    ? { ...place, node: place.node.typeAnnotation.typeAnnotation }
    : undefined;

/** `as const` や `satisfies` を外した値 */
const bare = (place: Place): Place =>
  'expression' in place.node && isNode(place.node.expression)
    ? bare({ ...place, node: place.node.expression })
    : place;

/** `typeof NAME` と、その中（`(typeof ROWS)[number][0]`）の値の書き方 */
function valuesOf(at: Place): Place[] {
  const { node } = at;
  if (node.type === 'TSParenthesizedType') return valuesOf({ ...at, node: node.typeAnnotation });
  if (node.type === 'TSTypeQuery' && node.exprName.type === 'Identifier') {
    const found = find(at.source, node.exprName.name);
    return found?.node.type === 'VariableDeclarator' && found.node.init !== null
      ? [bare({ ...found, node: found.node.init })]
      : [];
  }
  if (node.type !== 'TSIndexedAccessType') return [];
  const { indexType } = node;
  const keys =
    indexType.type === 'TSNumberKeyword'
      ? undefined
      : new Set(choicesOf({ ...at, node: indexType }).map(String));
  return valuesOf({ ...at, node: node.objectType }).flatMap((from) => {
    if (from.node.type === 'ArrayExpression') {
      return from.node.elements.flatMap((one, i) =>
        one !== null && keys?.has(String(i)) !== false ? [bare({ ...from, node: one })] : [],
      );
    }
    if (from.node.type !== 'ObjectExpression') return fail(from, '値を読めない');
    return from.node.properties.flatMap((one) =>
      one.type === 'Property' && keys?.has(nameOf(one.key) ?? '') === true
        ? [bare({ ...from, node: one.value })]
        : [],
    );
  });
}

type Choice = string | number;
const valueOf = (node: Node): Choice | undefined =>
  node.type === 'Literal' && (typeof node.value === 'string' || typeof node.value === 'number')
    ? node.value
    : undefined;

/** 文字列や数の候補（`'a' | 'b'`、`keyof Props`、`(typeof LIST)[number]`）を全部 */
export function choicesOf(at: Place): Choice[] {
  const { node } = at;
  const inner = (one: Node): Choice[] => choicesOf({ ...at, node: one });
  if (node.type === 'TSLiteralType') return [valueOf(node.literal) ?? fail(at, '候補を読めない')];
  if (node.type === 'TSUnionType') return node.types.flatMap(inner);
  if (node.type === 'TSParenthesizedType') return inner(node.typeAnnotation);
  if (node.type === 'TSTypeOperator' && node.operator === 'keyof') {
    const [value] = valuesOf({ ...at, node: node.typeAnnotation });
    if (value === undefined)
      return membersOf({ ...at, node: node.typeAnnotation }).map(({ name }) => name);
    if (value.node.type === 'ObjectExpression') {
      return value.node.properties.map((one) =>
        one.type === 'Property'
          ? (nameOf(one.key) ?? fail(value, 'キーを読めない'))
          : fail(value, '展開は読めない'),
      );
    }
  }
  if (node.type === 'TSIndexedAccessType') {
    const values = valuesOf(at).map(
      (value) => valueOf(value.node) ?? fail(value, '候補を読めない'),
    );
    if (values.length > 0) return [...new Set(values)];
  }
  if (node.type === 'TSTypeReference') {
    const [from, by] = node.typeArguments?.params ?? [];
    const name = nameOf(node.typeName);
    if ((name === 'Exclude' || name === 'Extract') && from !== undefined && by !== undefined) {
      const named = new Set(inner(by));
      return inner(from).filter((one) => named.has(one) === (name === 'Extract'));
    }
    const target = targetOf(at);
    const written = writtenOf(at) ?? target;
    if (written !== undefined && written.node !== node) return choicesOf(written);
  }
  return fail(at, '候補を読めない');
}

const merged = (members: readonly Member[], isOptional: (all: Member[]) => boolean): Member[] =>
  [...Map.groupBy(members, ({ name }) => name)].map(([name, all]) => ({
    name,
    optional: isOptional(all),
    places: all.flatMap(({ places }) => places),
  }));

/** 候補のどれもが持つもの */
const common = (parts: readonly Member[][]): Member[] =>
  merged(parts.flat(), (all) => all.some(({ optional }) => optional)).filter(({ name }) =>
    parts.every((part) => part.some((one) => one.name === name)),
  );

/** `Omit` など、TypeScript に元からあるもの */
function utility(name: string | undefined, first: Place, second: Place | undefined) {
  if (name === 'Readonly') return membersOf(first);
  if (name === 'Partial' || name === 'Required') {
    return membersOf(first).map(({ name: prop, places }) => ({
      name: prop,
      optional: name === 'Partial',
      places,
    }));
  }
  if ((name === 'Omit' || name === 'Pick') && second !== undefined) {
    const named = new Set(choicesOf(second).map(String));
    return membersOf(first).filter((one) => named.has(one.name) === (name === 'Pick'));
  }
  return undefined;
}

/** オブジェクトになりうるのに、読み方を書いていない型 */
const UNREAD: ReadonlySet<string> = new Set(['TSConditionalType', 'TSImportType', 'TSMappedType']);

/** オブジェクトの型が持つもの。外のパッケージの型のものは入らない */
export function membersOf(at: Place): Member[] {
  const { node } = at;
  const inner = (one: Node): Member[] => membersOf({ ...at, node: one });
  if (node.type === 'TSTypeLiteral' || node.type === 'TSInterfaceBody') {
    const members = node.type === 'TSTypeLiteral' ? node.members : node.body;
    return members.flatMap((one) => {
      if (one.type !== 'TSPropertySignature' && one.type !== 'TSMethodSignature') return [];
      const name = nameOf(one.key);
      if (name === undefined || one.computed) return [];
      return [{ name, optional: one.optional, places: [{ ...at, node: one }] }];
    });
  }
  if (node.type === 'TSInterfaceDeclaration') {
    return node.extends.length === 0 ? inner(node.body) : fail(at, 'extends は読めない');
  }
  if (node.type === 'TSParenthesizedType') return inner(node.typeAnnotation);
  if (node.type === 'TSIntersectionType') {
    return merged(node.types.flatMap(inner), (all) => all.every(({ optional }) => optional));
  }
  if (node.type === 'TSUnionType') return common(node.types.map(inner));
  if (node.type === 'TSConditionalType' && node.extendsType.type === 'TSUnknownKeyword') {
    // `T extends unknown ? … : never` は、T の候補の 1 つずつに同じことをする書き方
    const name = textOf({ ...at, node: node.checkType });
    const given = at.names.get(name);
    const target = given === undefined ? undefined : (writtenOf(given) ?? given);
    const parts =
      target?.node.type === 'TSUnionType'
        ? target.node.types.map((part): Place => ({
            node: part,
            source: target.source,
            names: target.names,
          }))
        : [given];
    return common(
      parts.map((part) =>
        membersOf({
          ...at,
          node: node.trueType,
          names: part === undefined ? at.names : new Map([...at.names, [name, part]]),
        }),
      ),
    );
  }
  if (node.type === 'TSMappedType' && node.constraint.type === 'TSTypeOperator') {
    // `{ [K in keyof T]: … }` は、T の props をそのまま持つ
    return inner(node.constraint.typeAnnotation);
  }
  if (node.type === 'TSTypeReference') {
    const [first, second] = node.typeArguments?.params ?? [];
    const built =
      first === undefined
        ? undefined
        : utility(
            nameOf(node.typeName),
            { ...at, node: first },
            second === undefined ? undefined : { ...at, node: second },
          );
    if (built !== undefined) return built;
    const target = writtenOf(at) ?? targetOf(at);
    return target === undefined ? [] : membersOf(target);
  }
  if (node.type === 'TSIndexedAccessType') {
    // 候補の並び（`(typeof KINDS)[number]`）が持つものは無い
    if (valuesOf(at).length > 0) return [];
    // `Props['style']`。Props に無ければ、外のパッケージの型のもの
    const keys = new Set(choicesOf({ ...at, node: node.indexType }).map(String));
    return inner(node.objectType)
      .filter(({ name }) => keys.has(name))
      .flatMap(({ places }) => places.slice(0, 1))
      .flatMap((place) => membersOf(typeOf(place) ?? fail(place, '型を読めない')));
  }
  return UNREAD.has(node.type) ? fail(at, '中身を読めない') : [];
}
