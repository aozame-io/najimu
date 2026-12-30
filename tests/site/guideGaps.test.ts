/**
 * ガイドの書き忘れを見つける。部品や関数を足したら一覧（docs/components/index.md）に載せ、props には説明を英・日・中で書く。
 * 表に出てくる型は、その型の表（`<!-- props: GuideStep -->`）を同じページかほかのページに置く。
 */
import { describe, expect, test } from 'bun:test';
import { join, resolve } from 'node:path';

import { PROPS } from '../../apps/catalog/texts/props';
import { translationOf } from '../../apps/site/locales';
import { describeUi, type Described, type Prop } from '../../apps/site/ui/props';
import { exportsOf, textOf } from '../../apps/site/ui/source';
import { createTypeNotes, markedIn, noteLines, readPages } from '../../apps/site/ui/typeNotes';

const ROOT = resolve(import.meta.dir, '../..');

const described = describeUi();
const pages = await readPages(join(ROOT, 'docs'));
const english = [...pages].filter(([file]) => translationOf(file) === undefined);
const tables = new Set(english.flatMap(([, text]) => markedIn(text)));
const types = createTypeNotes(() => described, pages);

const entries = await Array.fromAsync(new Bun.Glob('packages/*/types{,Rich}.ts').scan(ROOT));
/** 出している部品、フック、関数。型は入らない */
const values = new Map(
  entries
    .flatMap((entry) => exportsOf(join(ROOT, entry)))
    .filter(([, place]) => !(place?.node.type ?? 'TS').startsWith('TS')),
);
const isComponent = (name: string): boolean =>
  /^[A-Z][a-z]/u.test(name) && values.get(name)?.node.type !== 'ClassDeclaration';

/** 名前の終わりで分かる、一覧に載せないもの */
const isUnlisted = (name: string): boolean =>
  /(?:Ja|ZhHans|Styles)$/u.test(name) || values.get(name)?.node.type === 'ClassDeclaration';
test.each(['', 'ja/', 'zh/'])('出しているものは、どれも %s の部品の一覧に載っている', (code) => {
  const index = pages.get(`${code}components/index.md`) ?? '';
  const missing = [...values.keys()].filter(
    (name) => !isUnlisted(name) && !index.includes(`\`${name}\``),
  );
  expect(missing).toEqual([]);
});

/** 表の無い部品。どれも理由がある */
const CHILDREN = '中身（children）のほかに受け取るものが無い';
const CHART = '`ChartProps` の表と同じで、違う 1 つは本文に書いてある';
const NO_TABLE: Readonly<Record<string, string>> = {
  BarChart: CHART,
  LineChart: CHART,
  DialogActions: CHILDREN,
  MenuAnchor: CHILDREN,
  MenuBody: CHILDREN,
  MenuSeparator: CHILDREN,
  ToolSeparator: CHILDREN,
  Toasts: CHILDREN,
};
test('部品には、どれも props の表がある', () => {
  const missing = [...values.keys()].filter(
    (name) => isComponent(name) && !tables.has(name) && !tables.has(`${name}Props`),
  );
  // 表ができたものや、もう無いものも、例外に残さない
  expect(missing.toSorted()).toEqual(Object.keys(NO_TABLE).toSorted());
});

const rows = [...tables].flatMap((name) =>
  (described.get(name)?.props ?? []).map(({ name: prop, type, description }) => ({
    at: `${name}.${prop}`,
    type,
    description,
  })),
);

test('表の props には、どれも説明がある', () => {
  expect(rows.filter(({ description }) => description === '').map(({ at }) => at)).toEqual([]);
});

test('props の説明には、日本語と中国語もある', () => {
  // `Copy` のようなコードだけの説明は、訳さない
  const isWords = (text: string): boolean => /\s/u.test(text.replaceAll(/`[^`]*`/gu, '').trim());
  const missing = rows.filter(
    ({ description: text }) =>
      isWords(text) && !(text in (PROPS['ja'] ?? {}) && text in (PROPS['zh'] ?? {})),
  );
  expect(missing.map(({ at, description }) => `${at}: ${description}`)).toEqual([]);
});

/** ガイドに無くてよい型 */
const ENGINE = '読むライブラリーを差し替える `engine` の中身。ふつうのアプリは渡さない';
const UNTOLD: Readonly<Record<string, string>> = {
  FrameRemote: '相手のページの関数を並べたもの。本文と見本に書いてある',
  MapEngine: ENGINE,
  ModelFile: ENGINE,
  ModelOpenOptions: ENGINE,
  ModelScene: ENGINE,
  PdfFile: ENGINE,
  PdfOpenOptions: ENGINE,
};
/** 言葉の一覧（`PdfWords`）は長く、変え方は本文にある。エディターの補完にも出る */
const lost = (text: string): string[] =>
  types.lostIn(text).filter((name) => !(name in UNTOLD) && !name.endsWith('Words'));

test('表に出てくる型は、どれもガイドで中身が分かる', () => {
  expect(rows.flatMap(({ at, type }) => lost(type).map((name) => `${at}: ${name}`))).toEqual([]);
  const seen = new Set(rows.flatMap(({ type }) => types.lostIn(type)));
  expect(Object.keys(UNTOLD).filter((name) => !seen.has(name))).toEqual([]);
});

test('関数やフックが受け取るものと返すものの型は、どれもガイドで中身が分かる', () => {
  const missing = [...values].flatMap(([name, place]) =>
    place === undefined || isComponent(name) || isUnlisted(name)
      ? []
      : lost(textOf(place).split(/[=]> [{(]|\) \{|\{\n/u)[0] ?? '').map(
          (type) => `${name}: ${type}`,
        ),
  );
  expect(missing).toEqual([]);
});

describe('表の下に出す型の説明', () => {
  const prop = (name: string, type: string): Prop => ({
    name,
    type,
    required: true,
    fallback: undefined,
    description: 'About it.',
  });
  const made = new Map<string, Described>([
    [
      'Shop',
      { name: 'Shop', element: undefined, props: [prop('place', 'Place'), prop('s', 'Side')] },
    ],
    ['Place', { name: 'Place', element: undefined, props: [prop('x', 'number')] }],
    ['Side', { name: 'Side', element: undefined, props: [], short: "'left' | 'right'" }],
    ['Lost', { name: 'Lost', element: undefined, props: [prop('y', 'number')] }],
  ]);
  const docs = new Map([
    ['shop.md', '# Shop\n\n<!-- props: Shop -->\n'],
    ['components/places.md', '# Places\n\n<!-- props: Place -->\n'],
    ['ja/shop.md', '# 店\n\n<!-- props: Shop -->\n'],
    ['ja/components/places.md', '# 場所 {#places}\n\n<!-- props: Place -->\n'],
  ]);
  const notes = createTypeNotes(() => made, docs);

  test('ある組み合わせで書けない props（`never`）も、書ける組み合わせがあれば表に残る', () => {
    const bins = described.get('HistogramProps')?.props.find(({ name }) => name === 'bins');
    expect(bins?.type).toBe('readonly HistogramBin[]');
    expect(described.get('HistogramProps')?.props.map(({ name }) => name)).toContain('values');
  });

  test('短い型は中身を、表のある型はそのページへのリンクを出す', () => {
    expect(noteLines(notes, 'shop.md', 'Shop')).toBe(
      "- `Place`: [Places](./components/places.md)\n- `Side`: `'left' | 'right'`",
    );
  });

  test('訳のページでは、訳のページの題名でリンクする', () => {
    expect(noteLines(notes, 'ja/shop.md', 'Shop')).toContain('[場所](./components/places.md)');
  });

  test('表も短い中身も無い型を見つける', () => {
    expect(notes.lostIn('readonly Lost[] | Place | Side')).toEqual(['Lost']);
  });
});
