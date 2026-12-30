/** 意味の近いページを探す検索（src/meaning/）。モデルを入れて動かす所は packed.test.ts */
import { describe, expect, test } from 'bun:test';

import { DIMENSIONS } from '../src/meaning/files';
import { smaller } from '../src/meaning/model';
import { nearest } from '../src/meaning/nearest';
import { isEnough, isTypedOn } from '../src/meaning/order';
import { rowsOf } from '../src/meaning/write';
import type { Entry } from '../src/search';
import { proseEntries } from '../src/searchEntries';
import { example } from './example';

describe('言葉の結果だけで足りるか', () => {
  test.each(['MSW', 'date picker', '印刷', 'スクリーンリーダー', 'ダークモード'])(
    '短い言葉（%s）なら足りる',
    (text) => {
      expect(isEnough(text, [])).toBe(true);
    },
  );

  test.each([
    'how do I ask before deleting',
    '消す前に本当にいいか聞きたい',
    '删除之前想再问一下用户',
  ])('文（%s）なら、意味の近いページを上に出す', (text) => {
    expect(isEnough(text, ['Buttons', '日付と時刻'])).toBe(false);
  });

  test('文でも、見出しにそのまま載っていれば足りる', () => {
    expect(isEnough('How do I report a bug?', ['FAQ > How do I report a bug?'])).toBe(true);
    expect(isEnough('不具合を知らせるには', ['FAQ > 不具合を知らせるには'])).toBe(true);
  });
});

test('ブラウザーに渡すモデルは、選んだ語の行だけを、同じ順に持つ', () => {
  const half = DIMENSIONS / 2;
  const rows = ['<bos>', '<eos>', 'a', 'b', 'c'];
  const { names, steps, words } = smaller(
    {
      runtime: new Uint8Array(),
      encoder: new Uint8Array(),
      names: rows.slice(2),
      steps: Float32Array.from(rows, (_, i) => i),
      words: Uint8Array.from({ length: rows.length * half }, (_, i) => Math.floor(i / half)),
    },
    (word) => word !== 1,
  );
  expect(names).toEqual(['a', 'c']);
  expect([...steps]).toEqual([0, 1, 2, 4]);
  expect([0, 1, 2, 3].map((row) => words[row * half + half - 1])).toEqual([0, 1, 2, 4]);
});

test('続きを打つ間は同じ質問で、別の文を貼ったら違う質問', () => {
  expect(isTypedOn('スマホでどう', 'スマホでどう見えるか')).toBe(true);
  expect(isTypedOn('スマホでどうみ', 'スマホでどう見')).toBe(true);
  expect(isTypedOn('スマホでどう見えるか', 'スマホ')).toBe(true);
  expect(isTypedOn('スマホでどう見えるか', '消す前に本当にいいか聞きたい')).toBe(false);
  expect(isTypedOn('', 'スマホ')).toBe(false);
});

test('開いているガイドのページは、少しだけ先に来る', () => {
  const rows = ['ja/pwa/a', 'ja/web/a', 'ja/web/b'];
  const first = (...near: number[]) =>
    nearest(new Float32Array([1]), new Int8Array(near), rows, { count: 1, here: 'ja/web/' });
  expect(first(100, 95, 10)).toEqual(['ja/web/a']);
  expect(first(100, 50, 10)).toEqual(['ja/pwa/a']);
});

test('言葉でも見つかったページは、その順に、少しだけ先に来る', () => {
  const rows = ['a#1', 'b#1', 'c'];
  const order = (worded: string[], ...near: number[]) =>
    nearest(new Float32Array([1]), new Int8Array(near), rows, { count: 3, worded });
  expect(order([], 100, 95, 94)).toEqual(['a#1', 'b#1', 'c']);
  expect(order(['c', 'b'], 100, 95, 94)).toEqual(['c', 'a#1', 'b#1']);
  expect(order(['c'], 100, 95, 50)).toEqual(['a#1', 'b#1', 'c']);
});

test('nearest は、近い順に 1 ページ 1 つずつ選ぶ', () => {
  const vectors = new Int8Array([1, 0, 9, 0, 5, 0, 0, 9]);
  const rows = ['a#1', 'a#2', 'b#1', 'c'];
  expect(nearest(new Float32Array([1, 0]), vectors, rows, { count: 2 })).toEqual(['a#2', 'b#1']);
  expect(DIMENSIONS).toBe(384);
});

describe('文と、その行き先', () => {
  const entries = (path: string, ...ids: readonly string[]): Entry[] =>
    ids.map((id) => ({ id: path + id, title: `${path}${id}`, text: 'x' }));
  const idsOf = (rows: ReturnType<typeof rowsOf>, language: string) =>
    rows.map(({ ids }) => ids.get(language));

  test('同じ見出しの文は、どの言語のものも、読む人の言語のページに行く', () => {
    const rows = rowsOf(
      new Map([
        ['en', entries('a', '', '#b')],
        ['ja', entries('ja/a', '', '#b')],
      ]),
      'en',
    );
    expect(rows).toHaveLength(4);
    expect(idsOf(rows, 'ja')).toEqual(['ja/a', 'ja/a', 'ja/a#b', 'ja/a#b']);
  });

  test('見出しの数が違う古い訳は、文を使わず、同じ見出しかページの頭に行く', () => {
    const rows = rowsOf(
      new Map([
        ['en', entries('a', '', '#b', '#c')],
        ['ja', entries('ja/a', '', '#c')],
      ]),
      'en',
    );
    expect(rows.map(({ text }) => text)).toEqual(['a\nx', 'a#b\nx', 'a#c\nx']);
    expect(idsOf(rows, 'ja')).toEqual(['ja/a', 'ja/a', 'ja/a#c']);
  });
});

test('コードの例は、ほかに文が無い見出しでだけ読む', () => {
  const html =
    '<h2 id="a">A</h2><p>Words</p><pre class="x">code a</pre><h2 id="b">B</h2><pre>code b</pre>';
  expect(proseEntries('p', 'P', html).map(({ text }) => text)).toEqual(['Words', 'code b']);
});

test('languages に書いた言語の人だけに出る。知らない言語は、作り始める前に止まる', () => {
  expect(example({ search: { meaning: true } }).meaningIn).toEqual(['en', 'ja', 'zh']);
  expect(example({ search: { meaning: { languages: ['ja'] } } }).meaningIn).toEqual(['ja']);
  expect(() => example({ search: { meaning: { languages: ['jp'] } } })).toThrow(
    'jp is not in languages',
  );
});

test('書かなければ動かず、トップページと exclude のページは、どの設定でも出ない', () => {
  expect(example().hasMeaning).toBeUndefined();
  expect(example({ search: { meaning: false } }).hasMeaning).toBeUndefined();
  const all = example({ search: { meaning: true } }).hasMeaning;
  expect([all?.('index.md'), all?.('news.md')]).toEqual([false, true]);
  const some = example({ search: { meaning: { exclude: ['news.md'] } } }).hasMeaning;
  expect([some?.('index.md'), some?.('news.md'), some?.('a.md')]).toEqual([false, false, true]);
});
