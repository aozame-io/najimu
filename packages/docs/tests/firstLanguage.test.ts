/** 初めて来た人に出すサイトの言語（src/firstLanguage.ts） */
import { describe, expect, test } from 'bun:test';

import { firstLanguageScript, openFirstLanguage } from '../src/firstLanguage';
import { example } from './example';

const ORIGIN = 'https://example.test';
const CODES = ['ja', 'zh'];
const LANGUAGE_KEY = 'example-docs-language';

type Visit = {
  languages?: string[];
  url?: string;
  chosen?: string;
  referrer?: string;
  blocked?: boolean;
};

/** 英語のページを開いて、飛ばされた先と、覚えた言語を返す */
function visit({
  languages = [],
  url = '/najimu/',
  chosen,
  referrer = '',
  blocked = false,
}: Visit) {
  const saved = new Map(chosen === undefined ? [] : [[LANGUAGE_KEY, chosen]]);
  let opened: string | undefined;
  const guard = () => {
    if (blocked) throw new Error('SecurityError');
  };
  const { origin, pathname, search, hash } = new URL(url, ORIGIN);
  const page: Parameters<typeof openFirstLanguage>[0] = {
    location: {
      origin,
      pathname,
      search,
      hash,
      replace: (to) => {
        opened = String(to);
      },
    },
    document: { referrer },
    navigator: { languages },
    localStorage: {
      getItem: (key) => {
        guard();
        return saved.get(key) ?? null;
      },
      setItem: (key, value) => {
        guard();
        saved.set(key, value);
      },
    },
  };
  openFirstLanguage(page, '/najimu/', CODES, LANGUAGE_KEY, 'en');
  return { opened, saved: saved.get(LANGUAGE_KEY) };
}

describe('初めて来た人', () => {
  test.each([
    [['ja-JP', 'en-US'], '/najimu/ja/'],
    [['zh-CN'], '/najimu/zh/'],
    [['zh-Hans-HK'], '/najimu/zh/'],
    [['fr', 'ja'], '/najimu/ja/'],
    [['en-US', 'ja'], undefined],
    [['zh-TW'], undefined],
    [['zh-Hant', 'ja'], '/najimu/ja/'],
    [['fr'], undefined],
    [[], undefined],
  ])('%j', (languages, opened) => {
    expect(visit({ languages }).opened).toBe(opened);
  });

  test('同じページの、同じ場所を開く', () => {
    const url = '/najimu/api/cli?a=1#build';
    expect(visit({ languages: ['ja'], url }).opened).toBe('/najimu/ja/api/cli?a=1#build');
  });

  test('保存を禁じているブラウザでも、ブラウザの言語で開く', () => {
    expect(visit({ languages: ['ja'], blocked: true }).opened).toBe('/najimu/ja/');
  });
});

describe('自分で選んだ人', () => {
  test('選んだ言語が、ブラウザの言語より先', () => {
    expect(visit({ languages: ['ja'], chosen: 'root' }).opened).toBeUndefined();
    expect(visit({ languages: ['en'], chosen: 'zh' }).opened).toBe('/najimu/zh/');
    expect(visit({ languages: ['ja'], chosen: 'gone' }).opened).toBeUndefined();
  });

  test('訳から English を新しいタブで開いたら、英語のままにして覚える', () => {
    const referrer = `${ORIGIN}/najimu/ja/api/cli?q=1`;
    const url = '/najimu/api/cli';
    expect(visit({ languages: ['ja'], chosen: 'ja', url, referrer })).toEqual({
      opened: undefined,
      saved: 'root',
    });
    expect(visit({ languages: ['ja'], url, referrer, blocked: true }).opened).toBeUndefined();
  });

  test('ほかのページから来ただけなら、選んだことにしない', () => {
    const referrer = `${ORIGIN}/najimu/demo/showcase/`;
    expect(visit({ languages: ['ja'], referrer })).toEqual({
      opened: '/najimu/ja/',
      saved: undefined,
    });
  });
});

test('ページに書くスクリプトは、それだけで動く', () => {
  const opened: string[] = [];
  const page = {
    location: {
      origin: ORIGIN,
      pathname: '/najimu/x',
      search: '',
      hash: '',
      replace: (to: string) => opened.push(to),
    },
    document: { referrer: '' },
    navigator: { languages: ['ja'] },
    localStorage: { getItem: () => null },
  };
  // oxlint-disable-next-line typescript/no-implied-eval, eslint/no-new-func -- 文字列のまま動くことを見る
  Reflect.apply(new Function('window', firstLanguageScript(example(), '/najimu/')), undefined, [
    page,
  ]);
  expect(opened).toEqual(['/najimu/ja/x']);
});
