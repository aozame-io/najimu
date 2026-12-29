/** 試験で使う、Najimu と違うプロジェクトの設定 */
import type { Docs, DocsConfig } from '../src/config';
import { defineDocs } from '../src/defineDocs';
import type { Page } from '../src/view/page';

export const example = (own: Partial<DocsConfig> = {}): Docs =>
  defineDocs({
    name: 'Example',
    url: 'https://example.com/tools/',
    repository: 'https://github.com/example/tools',
    languages: {
      en: { label: 'English', lang: 'en-GB', description: 'Tools.' },
      ja: { label: '日本語', lang: 'ja', description: '道具。' },
      zh: { label: '简体中文', lang: 'zh-CN', description: '工具。' },
    },
    ...own,
  });

/** そのうちの 1 ページ */
export const BASE = '/tools/main/';
export const PAGE: Page = {
  base: BASE,
  path: 'ja/forms',
  code: 'ja',
  title: 'フォーム',
  headings: [],
  toc: [
    { text: 'はじめに', collapsed: false, items: [{ text: 'フォーム', path: 'ja/forms' }] },
    {
      text: '基本',
      collapsed: true,
      items: [
        { text: '一覧', path: 'ja/components/' },
        { text: 'ボタン', path: 'ja/components/buttons' },
        { text: 'カメラ', path: 'ja/components/camera' },
      ],
    },
    { text: 'その他', collapsed: true, items: [{ text: 'FAQ', path: 'ja/faq' }] },
  ],
  outdated: false,
  isFront: false,
  isWide: false,
  channel: { label: 'main', menu: [], notice: undefined },
  search: `${BASE}search/ja.json`,
};
