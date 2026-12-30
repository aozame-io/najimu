/** 部品のソース（packages/）を構文として読み、名前の宣言を、別のファイルまでたどって見つける */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { type Node, parseSync, visitorKeys } from 'oxc-parser';
import { ResolverFactory } from 'oxc-resolver';

const PACKAGES = `${resolve(import.meta.dirname, '../../../packages')}/`;

/** React の型で読む */
const resolver = new ResolverFactory({
  conditionNames: ['react', 'import', 'default'],
  extensions: ['.ts', '.tsx'],
});

type Named = { from: string; name: string };

/** 読んだファイル。名前から、宣言か、別のファイルの名前を引く */
type Source = {
  path: string;
  text: string;
  declared: Map<string, Node>;
  imported: Map<string, Named>;
  exported: Map<string, Named | string>;
  /** `export * from` の行き先 */
  stars: string[];
  /** 宣言の始まりの位置から、そのすぐ上の説明 */
  comments: Map<number, string>;
};
/** 型の書いてある場所。`names` は、そこで見える型引数 */
export type Place = { node: Node; source: Source; names: ReadonlyMap<string, Place> };

export const textOf = ({ node, source }: Place): string => source.text.slice(node.start, node.end);
export const fail = (at: Place, why: string): never => {
  throw new Error(`${at.source.path}: ${why}: ${textOf(at)}`);
};

export const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && 'type' in value;

/** 子を、書いてある順に */
export function childrenOf(node: Node): Node[] {
  const fields = new Map<string, unknown>(Object.entries(node));
  return (visitorKeys[node.type] ?? [])
    .flatMap((key): unknown => fields.get(key))
    .filter(isNode)
    .toSorted((a, b) => a.start - b.start);
}

export const nameOf = (node: Node): string | undefined => {
  if (node.type === 'Identifier') return node.name;
  return node.type === 'Literal' ? String(node.value) : undefined;
};

/** `/** … *\/` の本文。`@deprecated` のような札から後ろは入れない */
const bodyOf = (comment: string): string =>
  comment
    .slice(1)
    .replaceAll(/^[ \t]*\*[ \t]?/gmu, '')
    .replace(/(?:^|\n)\s*@[\s\S]*$/u, '');

const sources = new Map<string, Source>();

function read(path: string): Source {
  const known = sources.get(path);
  if (known !== undefined) return known;
  // oxlint-disable-next-line node/no-sync -- Markdown の変換（apps/site/guide/markdown.ts）は、待てない
  const text = readFileSync(path, 'utf8');
  // oxlint-disable-next-line node/no-sync -- 上と同じ
  const { program, comments, errors } = parseSync(path, text);
  if (errors[0] !== undefined) throw new Error(`${path}: ${errors[0].message}`);
  const source: Source = {
    path,
    text,
    declared: new Map(),
    imported: new Map(),
    exported: new Map(),
    stars: [],
    comments: new Map(),
  };
  comments.forEach(({ type, value, end }) => {
    if (type !== 'Block' || !value.startsWith('*')) return;
    const gap = /^(?:\s|\/\/[^\n]*\n|\/\*(?!\*)[\s\S]*?\*\/)*/u.exec(text.slice(end))?.[0] ?? '';
    source.comments.set(end + gap.length, bodyOf(value));
  });
  const declare = (node: Node, isExported: boolean): void => {
    const add = (id: Node | null, of: Node): void => {
      const name = id === null ? undefined : nameOf(id);
      if (name === undefined) return;
      // 同じ名前の値と型では、型を取る。多重定義の関数は、最初のもの
      if (!source.declared.has(name) || of.type.startsWith('TS')) source.declared.set(name, of);
      if (isExported) source.exported.set(name, name);
    };
    if (node.type === 'VariableDeclaration') node.declarations.forEach((one) => add(one.id, one));
    else if ('id' in node && (node.id === null || isNode(node.id))) add(node.id, node);
  };
  program.body.forEach((node) => {
    if (node.type === 'ImportDeclaration') {
      node.specifiers.forEach((one) => {
        const name = one.type === 'ImportSpecifier' ? nameOf(one.imported) : '*';
        source.imported.set(one.local.name, { from: node.source.value, name: name ?? '*' });
      });
    } else if (node.type === 'ExportAllDeclaration') {
      source.stars.push(node.source.value);
    } else if (node.type === 'ExportNamedDeclaration') {
      if (node.declaration !== null) {
        // 説明は `export` の上にある
        const comment = source.comments.get(node.start);
        if (comment !== undefined) source.comments.set(node.declaration.start, comment);
        declare(node.declaration, true);
      }
      node.specifiers.forEach((one) => {
        const [name, as] = [nameOf(one.local) ?? '', nameOf(one.exported) ?? ''];
        source.exported.set(as, node.source === null ? name : { from: node.source.value, name });
      });
    } else declare(node, false);
  });
  sources.set(path, source);
  return source;
}

/** import の行き先。外のパッケージなら undefined */
function follow(source: Source, from: string): Source | undefined {
  const { path, error } = resolver.sync(dirname(source.path), from);
  if (path === undefined) throw new Error(`${source.path}: ${from} が無い: ${error}`);
  return path.startsWith(PACKAGES) && !path.includes('/node_modules/') && /\.tsx?$/u.test(path)
    ? read(path)
    : undefined;
}

function exportOf(source: Source | undefined, name: string): Place | undefined {
  if (source === undefined) return undefined;
  const found = source.exported.get(name);
  if (typeof found === 'string') return find(source, found);
  if (found !== undefined) return exportOf(follow(source, found.from), found.name);
  return source.stars
    .values()
    .map((from) => exportOf(follow(source, from), name))
    .find((place) => place !== undefined);
}

/** ファイルの中の名前が指す宣言。外のパッケージのものなら undefined */
export function find(source: Source, name: string): Place | undefined {
  const node = source.declared.get(name);
  if (node !== undefined) return { node, source, names: new Map() };
  const from = source.imported.get(name);
  return from === undefined ? undefined : exportOf(follow(source, from.from), from.name);
}

const namesIn = (source: Source | undefined): string[] =>
  source === undefined
    ? []
    : [...source.exported.keys(), ...source.stars.flatMap((from) => namesIn(follow(source, from)))];

/** 入口が出している名前と、その宣言 */
export function exportsOf(path: string): [name: string, place: Place | undefined][] {
  const source = read(path);
  return [...new Set(namesIn(source))].map((name) => [name, exportOf(source, name)]);
}
