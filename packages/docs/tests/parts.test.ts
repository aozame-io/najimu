/** 名前ごとの短い Markdown（src/parts.ts）と、それを並べる llms.txt */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { buildDocs } from '../src/build/build';
import type { DocsConfig, PartsOptions } from '../src/config';
import { sidebarFromReadme } from '../src/pages';
import { partsOf, type Part } from '../src/parts';
import { example } from './example';

function find(own: PartsOptions, pages: Record<string, string>): Part[] {
  const { parts } = example({ parts: own });
  if (parts === undefined) throw new Error('parts が無い');
  return partsOf(parts, new Map(Object.entries(pages)));
}
const textOf = (parts: readonly Part[], name: string): string =>
  parts.find((part) => part.name === name)?.markdown ?? '';

const DATA = `# Data

- Rows: \`Table\`
- Things in things: \`Tree\`

## Tables

\`Table\` shows rows.

### Many rows

\`BigTable\` is for thousands.

### On paper

All rows are printed.

## Folders {#tree}

\`Tree\` shows folders.
`;

describe('名前ごとに切り出す', () => {
  const parts = find({ names: ['Tree', 'Table', 'BigTable'] }, { 'data.md': DATA });

  test('その名前の節と、ページの始まりだけになる', () => {
    expect(textOf(parts, 'Tree')).toBe(
      '# Data\n\n- Rows: `Table`\n- Things in things: `Tree`\n\n## Folders {#tree}\n\n`Tree` shows folders.\n',
    );
  });

  test('ほかの名前だけの小見出しは外し、だれのものでもない小見出しは残す', () => {
    expect(textOf(parts, 'Table')).not.toContain('Many rows');
    expect(textOf(parts, 'Table')).toContain('All rows are printed.');
    const big = textOf(parts, 'BigTable');
    expect(big).toContain('## Tables\n\n### Many rows');
    expect(big).not.toContain('`Table` shows rows.');
  });

  test('ページに出てくる順に並び、見出しの住所が付く', () => {
    expect(parts.map(({ name, page, hash }) => `${name} ${page}#${hash}`)).toEqual([
      'Table data.md#tables',
      'BigTable data.md#many-rows',
      'Tree data.md#tree',
    ]);
  });

  test('コードの中の ## は、見出しではない', () => {
    const text =
      '# A\n\n## One\n\n`Tree`\n\n````md\n## Two\n```\n## Three\n```\n````\n\nThe end.\n';
    expect(textOf(find({ names: ['Tree'] }, { 'a.md': text }), 'Tree')).toBe(text);
  });

  test('文で説明しているページを、コードで使うだけのページより先に選ぶ。名前の一部には当たらない', () => {
    const pages = {
      'a.md': `# A\n\n## Use\n\n${'Tree Tree Tree\n'.repeat(9)}`,
      'b.md': '# B\n\n## Tree\n\n`Tree` is this.\n',
      'c.md': `# C\n\n## Other\n\n${'`TreeItem` `useTree`\n'.repeat(9)}`,
    };
    expect(find({ names: ['Tree'] }, pages).map(({ page }) => page)).toEqual(['b.md']);
  });

  test('isAbout のページと節が、いちばん先に選ばれる', () => {
    const pages = {
      'a.md': '# A\n\n## Use\n\n`Tree` `Tree` `Tree`\n',
      'b.md': '# B\n\n## Tree\n\n`Tree`\n\n## Props\n\n<!-- props: Tree -->\n\n## Rest\n\nx\n',
    };
    const isAbout = (name: string, text: string): boolean => text.includes(`props: ${name} `);
    const [part] = find({ names: ['Tree'], isAbout }, pages);
    expect(part?.page).toBe('b.md');
    expect(part?.markdown).toBe('# B\n\n## Tree\n\n`Tree`\n\n## Props\n\n<!-- props: Tree -->\n');
  });

  test('始まりが別の名前の見本でも、入れ方までは残る', () => {
    const start = '# Charts\n\n```sh\nbun add charts\n```\n\n';
    const text = `${start}\`\`\`tsx\n<Bars />\n\`\`\`\n\n## Lines\n\n\`Lines\`\n`;
    const isAbout = (name: string, piece: string): boolean => piece.includes(`<${name} />`);
    const charts = find({ names: ['Bars', 'Lines'], isAbout }, { 'charts.md': text });
    expect(textOf(charts, 'Lines')).toBe(`${start}\n## Lines\n\n\`Lines\`\n`);
  });
});

test('目次のリンクの後ろの文は、説明になる。折り返しはつなぎ、次の項目は入れない', () => {
  const readme = `## Start
- [A](./a.md): Tables
  and trees
- [B](./b.md)
- [C](./c.md):
  - [D](./d.md): Last`;
  expect(sidebarFromReadme(example(), readme)[0]?.items).toEqual([
    { text: 'A', link: '/a.md', about: 'Tables and trees' },
    { text: 'B', link: '/b.md' },
    { text: 'C', link: '/c.md' },
    { text: 'D', link: '/d.md', about: 'Last' },
  ]);
});

test('parts という名前のフォルダがほかにあれば、作り始める前に止まる', () => {
  expect(() => example({ folders: ['parts'], parts: { names: [] } })).toThrow(
    'parts is there twice',
  );
  expect(() => example({ folders: ['parts'] })).not.toThrow();
});

describe('サイトに出る形', () => {
  const FILES: Readonly<Record<string, string>> = {
    'docs/README.md':
      '# T\n\n## Start\n\n- [Data](./data.md): Tables and trees\n- [News](./news.md)\n',
    'docs/index.md': '---\nhero:\n  text: Two tools\n---\n',
    'docs/data.md': `${DATA}\nSee [tables](#tables) and [news](./news.md).\n`,
    'docs/news.md': '# News\n\n`Tree` `Tree` `Tree`\n',
    'docs/ja/data.md': '# データ\n\n## 木 {#tree}\n\n`Tree` は木。\n\n## 表 {#tables}\n\n`Table`\n',
  };
  const CONFIG: Partial<DocsConfig> = {
    languages: {
      en: { label: 'English', lang: 'en', description: 'Tools.' },
      ja: { label: '日本語', lang: 'ja', description: '道具。' },
    },
    parts: {
      names: () => ['Table', 'Tree'],
      write: (name, markdown) => `Import ${name}\n\n${markdown}`,
      exclude: ['news.md'],
    },
  };
  let root: string;
  const read = (file: string): Promise<string> => Bun.file(join(root, 'dist', file)).text();
  beforeAll(async () => {
    root = await mkdtemp(join(import.meta.dir, 'site-'));
    await Promise.all(
      Object.entries(FILES).map(([file, text]) => Bun.write(join(root, file), text)),
    );
    await buildDocs(example(CONFIG), { root });
  }, 60_000);
  afterAll(() => rm(root, { recursive: true, force: true }));

  test('llms.txt に、説明と名前と、1 つだけ読む方法がある', async () => {
    const text = await read('llms.txt');
    expect(text).toContain(
      '- [Data](https://example.com/tools/data.md): Tables and trees — `Table`, `Tree`\n',
    );
    expect(text).toContain('- [News](https://example.com/tools/news.md)\n');
    expect(text).toContain('open https://example.com/tools/parts/{name}.md, such as');
    expect(await read('ja/llms.txt')).toContain('https://example.com/tools/ja/parts/{name}.md');
  });

  test('短いページは、元のページを言い、リンクはどこからでも開ける', async () => {
    const text = await read('parts/Tree.md');
    expect(text).toStartWith(
      '---\ntitle: "Tree"\nurl: https://example.com/tools/data#tree\npage: https://example.com/tools/data.md\n---\n\nImport Tree\n',
    );
    expect(text).toContain('[tables](https://example.com/tools/data.md#tables)');
    expect(text).toContain('[news](https://example.com/tools/news.md)');
    expect(await read('ja/parts/Tree.md')).toContain('`Tree` は木。');
  });

  test('どのページにも無い名前があれば止まる', async () => {
    const parts = { names: ['Gone', 'Tree'], exclude: ['news.md'] };
    await expect(buildDocs(example({ ...CONFIG, parts }), { root })).rejects.toThrow(
      'no page has Gone',
    );
  });
});
