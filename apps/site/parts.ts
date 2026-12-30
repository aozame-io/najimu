/** AI が 1 つずつ引けるもの（`parts/Button.md`）: npm に出している部品と関数の名前と、ガイドのどこに書いてあるか */
import { dirname, join, resolve } from 'node:path';

import type { PartsOptions } from '@najimu/docs';
import type { Node } from 'oxc-parser';

import type { Described } from './ui/props';
import { exportsOf, type Place } from './ui/source';

const ROOT = resolve(import.meta.dirname, '../../packages');
const ENTRIES = await Array.fromAsync(new Bun.Glob('*/types{,Rich}.ts').scan(ROOT));

/** 部品の言葉の訳。使い方は、どれも docs/languages.md の 1 か所にある */
const WORDS = /(?:Ja|ZhHans)$|^(?:en|ja|zhHans)$/u;

/** まだガイドに書いていない関数。書いたら、ここから消す（tests/site/parts.test.ts が見る） */
export const UNWRITTEN: readonly string[] = [
  'columnLetters',
  'frameLink',
  'isSameQuote',
  'lineAt',
  'seekValues',
  'useLocale',
  'valueQuote',
];

type Exported = {
  /** `@najimu/files/react` */
  from: string;
  /** 頭だけの形（`function formatBytes(bytes: number, locale?: string): string`）。部品には無い */
  signature: string | undefined;
  /** 受け取るものと返すものの、型の名前 */
  types: readonly string[];
};

/** 関数か、関数を入れた `const`。`const` の型は、書いてあるものだけを読む */
function shapeOf(place: Place): Pick<Exported, 'signature' | 'types'> | undefined {
  const { node, source } = place;
  const { init } = node.type === 'VariableDeclarator' ? node : { init: undefined };
  const body = node.type === 'FunctionDeclaration' ? node.body : arrowBody(init);
  if (node.type !== 'FunctionDeclaration' && node.type !== 'VariableDeclarator') return undefined;
  const end = body?.start ?? (node.type === 'VariableDeclarator' ? node.id.end : node.end);
  const text = source.text
    .slice(node.start, end)
    .replace(/\s*=>\s*\(?\s*$/u, '')
    .replaceAll(/\s+/gu, ' ')
    .trim();
  const signature = node.type === 'VariableDeclarator' ? `const ${text}` : text;
  return { signature, types: [...new Set(typesIn(signature))] };
}

const arrowBody = (init: Node | null | undefined): Node | undefined =>
  init?.type === 'ArrowFunctionExpression' ? init.body : undefined;

const isComponent = (name: string): boolean => /^[A-Z]/u.test(name);

function readParts(): ReadonlyMap<string, Exported> {
  // `UiProvider` は core と ui の両方が出している。ふつうに使うのは、後から入る ui のほう
  return new Map(
    ENTRIES.toSorted().flatMap((entry) => {
      const from = `@najimu/${dirname(entry)}/react${entry.endsWith('Rich.ts') ? '/rich' : ''}`;
      return exportsOf(join(ROOT, entry)).flatMap(([name, place]) => {
        const shape = place === undefined || WORDS.test(name) ? undefined : shapeOf(place);
        if (shape === undefined) return [];
        const { signature, types } = shape;
        return [
          [name, { from, types, signature: isComponent(name) ? undefined : signature }] as const,
        ];
      });
    }),
  );
}

let read: ReadonlyMap<string, Exported> | undefined;
export const exportedParts = (): ReadonlyMap<string, Exported> => (read ??= readParts());

/** 表の印にあれば、その部品の表になる名前。`BarChart` と `LineChart` の props は、どちらも `ChartProps` */
const ownNames = (name: string): string[] => [
  name,
  ...(exportedParts().get(name)?.types ?? []).filter(
    (type) => isComponent(name) && type.endsWith('Props'),
  ),
];

/** `<!-- props: Button IconButton -->` の名前 */
const markedIn = (markdown: string): string[] =>
  Array.from(markdown.matchAll(/^<!-- props: (?<names>[\w ]+) -->$/gmu), ([, names = '']) =>
    names.split(' '),
  ).flat();

/** 型の中の、出している型の名前 */
const typesIn = (text: string): string[] => text.match(/\b[A-Z]\w+/gu) ?? [];

/** 表に出てくる型と、その型に出てくる型（`DataTable` → `Column`）。中身のあるものだけ */
function typesFor(
  names: readonly string[],
  described: ReadonlyMap<string, Described>,
  depth = 2,
): string[] {
  if (depth === 0) return [];
  const found = names
    .flatMap((name) => described.get(name)?.props ?? [])
    .flatMap(({ type }) => typesIn(type))
    .filter((type) => (described.get(type)?.props.length ?? 0) > 0);
  const next = [...new Set(found)];
  return [...new Set([...next, ...typesFor(next, described, depth - 1)])];
}

/** ページ全体に要るパッケージの文。1 つの部品には、要らないものまで入る */
const PACKAGES = /^(?!- ).*`@najimu\/ui`.*\(\.\.?\/(?:\.\.\/)?install\.md#packages\).*\n/mu;

export const partsWith = (described: () => ReadonlyMap<string, Described>): PartsOptions => ({
  names: () => [...exportedParts().keys()].filter((name) => !UNWRITTEN.includes(name)),
  isAbout: (name, markdown) => {
    const own = ownNames(name);
    return markedIn(markdown).some((marked) => own.includes(marked));
  },
  /** 先頭に import と関数の形を置き、最後に、まだ表の無い型を足す */
  write: (name, markdown) => {
    const { from = '', signature, types = [] } = exportedParts().get(name) ?? {};
    const marked = new Set(markedIn(markdown));
    const all = described();
    const own = ownNames(name);
    // 部品の props は 1 つの表だけにする（`DonutChart` と `DonutChartProps` は同じ中身）
    const isShown = own.some((one) => marked.has(one));
    // `FileBrowser<T extends FileItem>` の `FileItem` は、表には `T` としか出ない
    const others = types.filter((type) => !own.includes(type));
    const found = [...(isShown ? [] : [name]), ...others, ...typesFor([name, ...others], all)];
    const missing = new Set(
      found.filter(
        (one) =>
          !marked.has(one) &&
          (one === name || !own.includes(one)) &&
          (all.get(one)?.props.length ?? 0) > 0,
      ),
    );
    return [
      '```ts',
      `import { ${name} } from '${from}';`,
      ...(signature === undefined ? [] : ['', signature]),
      '```',
      '',
      markdown.replace(PACKAGES, ''),
      ...(missing.size === 0 ? [] : ['', `<!-- props: ${[...missing].join(' ')} -->`]),
    ].join('\n');
  },
  // 部品の説明ではなく、ついでに名前が出てくるページ
  exclude: [
    'introduction.md',
    'whats-new.md',
    'upgrading.md',
    'frameworks/*',
    'without-a-framework.md',
    'ai.md',
    'artifacts.md',
    'faq.md',
    'components/index.md',
  ],
});
