/**
 * ガイド（docs/）に出す props の表。部品のソース（packages/）の型・既定値・コメントから作るので、
 * ページには `<!-- props: Button IconButton -->` とだけ書く。GitHub ではただのコメントなので見えない。
 * 説明の訳は apps/catalog/texts/props/ にあり、無いものは英語のまま出る。
 */
import { join, resolve } from 'node:path';

import type { Function as FunctionNode, Node } from 'oxc-parser';

import { choicesOf, type Member, membersOf, targetOf, typeOf, writtenOf } from './shapes';
import { childrenOf, exportsOf, find, nameOf, type Place, textOf } from './source';

const ROOT = resolve(import.meta.dirname, '../../../packages');

/** 部品のあるパッケージが出しているものの入口。typesRich.ts は @najimu/markdown/<fw>/rich のもの */
const files = await Array.fromAsync(new Bun.Glob('*/types{,Rich}.ts').scan(ROOT));
const ENTRIES = files.toSorted().map((file) => join(ROOT, file));

export type Prop = {
  name: string;
  type: string;
  required: boolean;
  fallback: string | undefined;
  description: string;
};
export type Described = {
  name: string;
  props: Prop[];
  /** `button`: それに加えて、HTML のこの要素の属性を全部受ける */
  element: string | undefined;
  /** 型だけにある、1 行で言える中身。無ければ表で見せる */
  short?: string | undefined;
};

const oneLine = (text: string): string => text.replaceAll(/\s+/gu, ' ').trim();

const commentOf = ({ node, source }: Place): string => source.comments.get(node.start) ?? '';

/** どの部品でも同じ意味の props。ソースに説明が無いときに出す（訳は apps/catalog/texts/props/shared/common.ts） */
const COMMON: Readonly<Record<string, string>> = {
  style: 'CSS of your own for it, such as a width or a margin.',
  className: 'A class of your own, for its place on the page.',
  disabled: 'It cannot be used now.',
  invalid: 'Marks a value that cannot be used. A `FormField` gives it.',
  required: 'The form is not sent without a value. A `FormField` gives it.',
  placeholder: 'An example, shown while it is empty. It does not stand in for a label.',
  'aria-label': 'Its name for screen readers, where no label is seen.',
  'aria-describedby': 'The id of the text that says more about it. A `FormField` gives it.',
};

/** コメントの改行は、ソースの幅で折っただけのもの。props に無ければ、その型（`ButtonTone` など）のもの */
function describe({ name, places }: Member): string {
  const [first] = places;
  const own = [...new Set(places.map(commentOf))].filter((text) => text !== '');
  const type = first === undefined ? undefined : typeOf(first);
  const alias = type === undefined ? undefined : targetOf(type);
  const text = own.length === 0 && alias !== undefined ? commentOf(alias) : own.join('\n');
  return oneLine(text === '' ? (COMMON[name] ?? '') : text);
}

const isChoice = ({ node }: Place): boolean =>
  node.type === 'TSUnionType' && node.types.every((part) => part.type === 'TSLiteralType');

/** 省ける props の `Size | undefined` なら、`Size` のところ */
function withoutUndefined(type: Place): Place {
  if (type.node.type !== 'TSUnionType') return type;
  const [node, ...others] = type.node.types.filter((part) => part.type !== 'TSUndefinedKeyword');
  return node === undefined || others.length > 0 ? type : { ...type, node };
}

/** ソースに書いてある型。候補の名前（`ButtonTone`）と、出していない型の名前（`IconRef`）は、読む人が引けないので開く */
function typeText({ places, optional }: Member, isExported: (name: string) => boolean): string {
  const [first] = places;
  const given = first === undefined ? undefined : typeOf(first);
  const type = given === undefined || !optional ? given : withoutUndefined(given);
  if (type === undefined) throw new Error(`型を読めない: ${places.map(textOf).join(', ')}`);
  const alias = writtenOf(type);
  const name = type.node.type === 'TSTypeReference' ? nameOf(type.node.typeName) : undefined;
  const isOpened = alias !== undefined && (isChoice(alias) || !isExported(name ?? ''));
  const written = textOf(isOpened ? alias : type);
  const text = written.includes('typeof ')
    ? choicesOf(type).map(quoted).join(' | ')
    : oneLine(written.replaceAll(/\/\*\*[\s\S]*?\*\//gu, '')).replace(/^\| /u, '');
  // 省ける props では、undefined を渡せるのは言うまでもない
  return optional ? text.replace(/ \| undefined$/u, '') : text;
}

/** 要素の props を受け取る型。`SafeProps` は、渡させないものを除いた `ComponentProps` */
const ELEMENT_PROPS = new Set(['ComponentProps', 'SafeProps']);

/** 型の書き方をたどって、最初の `ComponentProps<'button'>` の要素を探す */
function elementOf(place: Place, seen = new Set<Node>()): string | undefined {
  const { node } = place;
  if (seen.has(node) || node.type === 'TSTypeLiteral') return undefined;
  seen.add(node);
  if (node.type === 'TSTypeReference') {
    const [argument] = node.typeArguments?.params ?? [];
    if (ELEMENT_PROPS.has(nameOf(node.typeName) ?? '') && argument !== undefined) {
      return textOf({ ...place, node: argument }).replaceAll(/['"]/gu, '');
    }
    const alias = writtenOf(place);
    const found = alias === undefined ? undefined : elementOf(alias, seen);
    if (found !== undefined) return found;
  }
  return childrenOf(node)
    .values()
    .map((child) => elementOf({ ...place, node: child }, seen))
    .find((found) => found !== undefined);
}

/** 最初の引数。`(options: Options = {})` なら `options: Options` */
function firstOf({ params }: FunctionNode): Node | undefined {
  const [first] = params;
  return first?.type === 'AssignmentPattern' ? first.left : first;
}

/** 表に出す既定値。空の文字列や関数は、省いたときの動きを説明の文で言う */
const LITERAL = /^(?:true|false|-?[\d.]+|'.+')$/u;

/** `{ tone = 'neutral' }` の既定値。関数の頭か、最初の `const { … } = props` に書いてある */
function fallbacks(component: FunctionNode, place: Place): Map<string, string> {
  const inBody = (component.body?.body ?? [])
    .flatMap((statement) =>
      statement.type === 'VariableDeclaration' ? statement.declarations : [],
    )
    .filter(({ init }) => init?.type === 'Identifier' && ['props', 'rest'].includes(init.name))
    .map(({ id }) => id);
  const patterns = [firstOf(component), ...inBody];
  return new Map(
    patterns
      .flatMap((pattern) => (pattern?.type === 'ObjectPattern' ? childrenOf(pattern) : []))
      .flatMap((one) => {
        if (one.type !== 'Property' || one.value.type !== 'AssignmentPattern') return [];
        const fallback = textOf({ ...place, node: one.value.right });
        return LITERAL.test(fallback) ? [[nameOf(one.key) ?? '', fallback] as const] : [];
      }),
  );
}

/** 部品が受ける props か、別名の付いた型の中身 */
function shapeOf(place: Place): Place | undefined {
  const { node } = place;
  if (node.type === 'TSTypeAliasDeclaration') return { ...place, node: node.typeAnnotation };
  if (node.type !== 'FunctionDeclaration') return undefined;
  const first = firstOf(node);
  const type = first !== undefined && 'typeAnnotation' in first ? first.typeAnnotation : undefined;
  return type?.type === 'TSTypeAnnotation' ? { ...place, node: type.typeAnnotation } : undefined;
}

const quoted = (choice: string | number): string =>
  typeof choice === 'string' ? `'${choice}'` : String(choice);

/** 候補だけの型なら、名前の付いた候補（`CameraError | 'noReader'`）も開いて並べる */
function choicesIn(type: Place): string | undefined {
  if (type.node.type !== 'TSUnionType' && type.node.type !== 'TSIndexedAccessType')
    return undefined;
  try {
    return choicesOf(type).map(quoted).join(' | ');
  } catch {
    // 候補だけではない
    return undefined;
  }
}

/** これより長いものや、説明の付いたものは、表で見せる */
const SHORT = 120;

/** 改行と説明を取って 1 行にした型 */
const typeLine = (text: string): string =>
  oneLine(text.replaceAll(/\/\*\*[\s\S]*?\*\//gu, ''))
    .replaceAll(/(?<open>^|\()\s*\| /gu, '$<open>')
    .replaceAll('( ', '(')
    .replaceAll(/,? \)/gu, ')');

/** 型の中身を 1 行で。エラーの class は、何のエラーかを言うもの（`kind` か `code`）だけ */
function shortOf(place: Place, isExported: (name: string) => boolean): string | undefined {
  const { node } = place;
  if (node.type === 'ClassDeclaration') {
    return node.body.body
      .values()
      .flatMap((one) => {
        if (one.type !== 'PropertyDefinition' || !one.typeAnnotation) return [];
        const name = nameOf(one.key);
        if (name !== 'kind' && name !== 'code') return [];
        const type = { ...place, node: one.typeAnnotation.typeAnnotation };
        const written = writtenOf(type) ?? type;
        return [`Error & { ${name}: ${choicesIn(written) ?? typeLine(textOf(written))} }`];
      })
      .next().value;
  }
  if (node.type !== 'TSTypeAliasDeclaration') return undefined;
  let type: Place = { ...place, node: node.typeAnnotation };
  // 出していない型の名前（`LinePlace`）は、読む人が引けないので開く
  // oxlint-disable-next-line no-restricted-syntax -- 開いた先がまた名前なら、続けて開く。何段あるかは開くまで分からない
  while (type.node.type === 'TSTypeReference' && !isExported(nameOf(type.node.typeName) ?? '')) {
    const written = writtenOf(type);
    if (written === undefined) break;
    type = written;
  }
  const choices = choicesIn(type);
  if (choices !== undefined) return choices;
  const text = textOf(type);
  const line = typeLine(text).replaceAll(/\b[A-Z][A-Za-z]+\b(?!['<])/gu, (name) => {
    const found = isExported(name) ? undefined : find(type.source, name)?.node;
    return found?.type === 'TSTypeAliasDeclaration' && found.typeAnnotation.type === 'TSTypeLiteral'
      ? typeLine(textOf({ ...type, node: found.typeAnnotation }))
      : name;
  });
  // どれか 1 つの形になるものと関数は、props の表にならない
  if (type.node.type === 'TSUnionType' || type.node.type === 'TSFunctionType') return line;
  return text.includes('/**') || line.length > SHORT ? undefined : line;
}

/** 出している部品と型を、名前で引けるようにする。React の型で読む */
export function describeUi(): Map<string, Described> {
  const all = ENTRIES.flatMap(exportsOf);
  const names = new Set(all.map(([name]) => name));
  return new Map(
    all.flatMap(([name, place]) => {
      if (place === undefined) return [];
      const shape = shapeOf(place);
      const defaults =
        place.node.type === 'FunctionDeclaration'
          ? fallbacks(place.node, place)
          : new Map<string, string>();
      const props = (shape === undefined ? [] : membersOf(shape))
        // `section?: never` は、書けないことを型に言わせるもの。ほかの組み合わせで書けるなら、そちらを見せる
        .map(({ name: prop, optional, places }) => ({
          name: prop,
          optional,
          places: places.filter((one) => typeOf(one)?.node.type !== 'TSNeverKeyword'),
        }))
        .filter(({ places }) => places.length > 0)
        .map((member): Prop => ({
          name: member.name,
          type: typeText(member, (type) => names.has(type)),
          required: !member.optional,
          fallback: defaults.get(member.name),
          description: describe(member),
        }))
        .toSorted((a, b) => Number(b.required) - Number(a.required));
      const element = shape === undefined ? undefined : elementOf(shape);
      return [
        [name, { name, props, element, short: shortOf(place, (type) => names.has(type)) }] as const,
      ];
    }),
  );
}
