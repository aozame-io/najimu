/**
 * ガイド（docs/）に出す props の表。部品のソース（packages/）の型・既定値・コメントから作るので、
 * ページには `<!-- props: Button IconButton -->` とだけ書く。GitHub ではただのコメントなので見えない。
 * 説明の訳は packages/catalog/texts/ の propsJa.ts・propsZh.ts にあり、無いものは英語のまま出る。
 */
import { join, resolve } from 'node:path';

import type { Function as FunctionNode, Node } from 'oxc-parser';

import { choicesOf, type Member, membersOf, targetOf, typeOf, writtenOf } from './shapes';
import { childrenOf, exportsOf, nameOf, type Place, textOf } from './source';

const ROOT = resolve(import.meta.dirname, '../../packages');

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
};

const oneLine = (text: string): string => text.replaceAll(/\s+/gu, ' ').trim();

const commentOf = ({ node, source }: Place): string => source.comments.get(node.start) ?? '';

/** コメントの改行は、ソースの幅で折っただけのもの。props に無ければ、その型（`ButtonTone` など）のもの */
function describe({ places }: Member): string {
  const [first] = places;
  const own = [...new Set(places.map(commentOf))].filter((text) => text !== '');
  const type = first === undefined ? undefined : typeOf(first);
  const alias = type === undefined ? undefined : targetOf(type);
  return oneLine(own.length === 0 && alias !== undefined ? commentOf(alias) : own.join('\n'));
}

const isChoice = ({ node }: Place): boolean =>
  node.type === 'TSUnionType' && node.types.every((part) => part.type === 'TSLiteralType');

/** ソースに書いてある型。候補の名前（`ButtonTone`）と、出していない型の名前（`IconRef`）は、読む人が引けないので開く */
function typeText({ places, optional }: Member, isExported: (name: string) => boolean): string {
  const [first] = places;
  const type = first === undefined ? undefined : typeOf(first);
  if (type === undefined) throw new Error(`型を読めない: ${places.map(textOf).join(', ')}`);
  const alias = writtenOf(type);
  const isOpened = alias !== undefined && (isChoice(alias) || !isExported(textOf(type)));
  const written = textOf(isOpened ? alias : type);
  const text = written.includes('typeof ')
    ? choicesOf(type)
        .map((choice) => (typeof choice === 'string' ? `'${choice}'` : String(choice)))
        .join(' | ')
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
        .map((member): Prop => ({
          name: member.name,
          type: typeText(member, (type) => names.has(type)),
          required: !member.optional,
          fallback: defaults.get(member.name),
          description: describe(member),
        }))
        .toSorted((a, b) => Number(b.required) - Number(a.required));
      const element = shape === undefined ? undefined : elementOf(shape);
      return [[name, { name, props, element }] as const];
    }),
  );
}
