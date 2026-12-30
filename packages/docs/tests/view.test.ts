/** 画面（src/view/）のうち、計算だけの所。動きは e2e/guide.spec.ts */
import { afterEach, describe, expect, test } from 'bun:test';

import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { useId } from 'preact/hooks';

import { excerpt, searchIn, tokenize } from '../src/search';
import { searchEntries, withSynonyms } from '../src/searchEntries';
import { isNear } from '../src/view/navigation';
import { ownIds } from '../src/view/ownIds';
import type { Page } from '../src/view/page';
import { applyTheme } from '../src/view/theme';
import { BASE, PAGE } from './example';

describe('検索', () => {
  test('見出しごとに分け、ページの頭はページそのものになる', () => {
    const html =
      '<h1 id="forms">Forms</h1><p>Top &amp; more</p><h2 id="labels">La<b>bels</b></h2><p>x</p>';
    expect(searchEntries('forms', 'Forms', html)).toEqual([
      { id: 'forms', title: 'Forms', text: 'Top & more' },
      { id: 'forms#labels', title: 'La bels', page: 'Forms', text: 'x' },
    ]);
  });

  test('日本語と中国語は 2 文字ずつ、ほかは語ごとに分ける', () => {
    expect(tokenize('日付と時刻 DatePicker')).toEqual([
      '日付',
      '付と',
      'と時',
      '時刻',
      'DatePicker',
    ]);
    expect(tokenize('色')).toEqual(['色']);
  });

  const { withWords: search, near } = searchIn([
    { id: 'ja/dates', title: '日付と時刻', text: '予約の画面で使います' },
    { id: 'ja/colors', title: '色', text: '色を選ぶ DatePicker ではない' },
    { id: 'ja/dates#range', title: '期間', page: '日付と時刻', text: 'はじめと終わり' },
  ]);

  test('文の途中の語で当たり、題名の当たりが先に来る', () => {
    expect(search('時刻')[0]?.id).toBe('ja/dates');
    expect(search('予約').map(({ id }) => id)).toEqual(['ja/dates']);
  });

  test('打ちかけの語でも、少し違う綴りでも当たる', () => {
    expect(search('datepi').map(({ id }) => id)).toEqual(['ja/colors']);
    expect(search('datepiker').map(({ id }) => id)).toEqual(['ja/colors']);
    expect(search('zzzz')).toEqual([]);
  });

  test('1 文字でも当たる。漢字やかなは、似た別の語には当たらない', () => {
    expect(search('時').map(({ id }) => id)).toEqual(['ja/dates', 'ja/dates#range']);
    expect(search('予算')).toEqual([]);
  });

  test('本文に無い呼び名でも当たり、ぴったり同じなら先頭に来る', () => {
    const entries = [
      { id: 'ja/models', title: 'Model', text: 'model model model' },
      { id: 'ja/overlays#a-dialog', title: 'ダイアログ', page: '重なり', text: '確かめる' },
    ];
    const synonyms = { 'overlays#a-dialog': ['modal', 'モーダル'] };
    const named = searchIn(withSynonyms(entries, synonyms, 'ja')).withWords;
    expect(named('modal')[0]?.id).toBe('ja/overlays#a-dialog');
    expect(named('Moda')[0]?.id).toBe('ja/overlays#a-dialog');
    expect(named('モーダル')[0]?.title).toBe('ダイアログ');
    expect(searchIn(withSynonyms(entries, synonyms, undefined)).withWords('モーダル')).toEqual([]);
  });

  test('打った言葉とぴったり同じ題のページが、よく当たるほかのページより先に来る', () => {
    const text = 'React React React';
    const page = 'React Router';
    const { withWords } = searchIn([
      { id: 'router', title: page, text },
      { id: 'router#use', title: 'Use React', page, text },
      { id: 'router#more', title: 'React and more', page, text },
      { id: 'faq#react', title: 'React', page: 'Questions', text: 'Yes' },
      { id: 'react', title: 'React', text: `Set up ${'the app and its parts '.repeat(20)}` },
    ]);
    expect(
      withWords('react ')
        .map(({ id }) => id)
        .slice(0, 2),
    ).toEqual(['react', 'faq#react']);
    expect(withWords('react router')[0]?.id).toBe('router');
  });

  test('意味の近いものは、ページの名前も付けて 1 つのまとまりにする。もう無い見出しは出ない', () => {
    expect(near(['ja/dates#range', 'ja/gone'], '近い')).toEqual([
      {
        id: 'ja/dates#range',
        title: '日付と時刻 › 期間',
        group: '近い',
        description: 'はじめと終わり',
      },
    ]);
  });

  test('長い文は、当たった所のあたりだけを出す', () => {
    const text = `${'a '.repeat(100)}target ${'b '.repeat(100)}`;
    const shown = excerpt(text, 'Target');
    expect(shown).toStartWith('…');
    expect(shown).toContain('target');
    expect(shown).toEndWith('…');
    expect(excerpt('short', 'none')).toBe('short');
  });
});

describe('ページの中身だけを入れ替えてよいか', () => {
  const kept = globalThis.location;
  const near = (path: string, page: Partial<Page> = {}) => {
    Object.assign(globalThis, { location: new URL(`http://x${BASE}ja/forms`) });
    return isNear({ ...PAGE, ...page }, new URL(path, 'http://x'));
  };
  afterEach(() => {
    Object.assign(globalThis, { location: kept });
  });

  test('目次にある、同じ言語のページだけ', () => {
    expect(near(`${BASE}ja/faq`)).toBe(true);
    expect(near(`${BASE}ja/forms`)).toBe(true);
    expect(near(`${BASE}forms`)).toBe(false);
    expect(near(`${BASE}apps/`)).toBe(false);
    expect(near('/tools/ja/faq')).toBe(false);
    expect(near(`http://y${BASE}ja/faq`)).toBe(false);
  });

  test('トップページからと、? の付いた行き先は、ふつうに開く', () => {
    expect(near(`${BASE}ja/faq`, { isFront: true })).toBe(false);
    expect(near(`${BASE}ja/faq?a=1`)).toBe(false);
  });
});

describe('明暗', () => {
  const kept = globalThis.localStorage;
  afterEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: kept, configurable: true });
  });
  const themed = (getItem: () => string | null): DOMStringMap => {
    Object.defineProperty(globalThis, 'localStorage', { value: { getItem }, configurable: true });
    const dataset: DOMStringMap = { najimuTheme: 'system' };
    applyTheme({ dataset }, 'key');
    return dataset;
  };

  test('覚えてあるものを使い、知らない値と、保存を禁じたブラウザーでは端末に合わせる', () => {
    expect(themed(() => 'dark')).toEqual({ najimuTheme: 'dark' });
    expect(themed(() => 'auto')).toEqual({ najimuTheme: 'system' });
    expect(themed(() => null)).toEqual({ najimuTheme: 'system' });
    const refused = (): string => {
      throw new Error('SecurityError');
    };
    expect(themed(refused)).toEqual({ najimuTheme: 'system' });
  });
});

describe('別々に描いたものを 1 枚に並べる', () => {
  const Field = () => h('input', { id: useId() });
  const two = h('div', {}, h(Field, {}), h(Field, {}));

  test('id は、渡した名前から始まって重ならない', () => {
    const html = renderToString(ownIds(two, 'stage'));
    expect(html).toContain('id="stage-0"');
    expect(html).toContain('id="stage-1"');
  });
});
