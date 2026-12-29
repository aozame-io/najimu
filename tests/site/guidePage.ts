/** 試験で使う、ガイドの 1 ページぶんの値 */
import type { Page } from '../../site/view/page';

export const BASE = '/najimu/main/';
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
  isHome: false,
  isGallery: false,
  channel: { label: 'main', menu: [], notice: undefined },
  search: `${BASE}search/ja.json`,
};
