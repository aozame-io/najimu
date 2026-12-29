/** 1 ページぶんの値。ビルド（site/guide/）が HTML に書き、画面（site/view/）が読む。 */
import type { currentChannel } from '../channels';

export type Section = {
  text: string;
  /** 初めは閉じておく */
  collapsed: boolean;
  items: { text: string; path: string }[];
};

export type Heading = { id: string; text: string; level: 2 | 3 };

export type Page = {
  /** サイトを置くパス。チャンネルの分も入る（`/najimu/main/`） */
  base: string;
  /** base より後ろ。トップページは `''`、部品の一覧は `ja/components/` */
  path: string;
  /** 英語は無い */
  code?: string | undefined;
  title: string;
  headings: Heading[];
  toc: Section[];
  /** `2026-12-29` */
  updated?: string | undefined;
  /** 訳が、原文の最近の変更に追いついていない */
  outdated: boolean;
  /** トップページ。横のメニューを閉じて、窓の幅いっぱいに見せる */
  isHome: boolean;
  /** 部品の一覧。絵を並べるので、本文の幅を広くする */
  isGallery: boolean;
  channel: Pick<ReturnType<typeof currentChannel>, 'label' | 'menu' | 'notice'>;
  /** 検索が読むファイル */
  search: string;
};

/** 本文を入れる要素と、`Page` を書く要素の id。前の画面と入れ替えるときにも読む */
export const ROOT = 'guide';
export const DATA = 'page';
export const ARTICLE = 'article';

/**
 * 本文の中で動く所を入れる要素の id。ビルドが先に描いておき、画面が後から動きを付ける（site/view/article.ts）。
 * ICONS は docs/icons.md の `<IconList />`、STAGE はトップページの見た目を選ぶ所
 */
export const ICONS = 'icon-list';
export const STAGE = 'stage';

/** 404 のページの `<body>` に付ける印。値はサイトを置くパス */
export const NOT_FOUND = 'notFound';

/** 明暗を覚えておく localStorage のキー。値は `dark`・`light`。前の版のサイト（VitePress）と同じにして、版を替えても引き継ぐ */
export const THEME_KEY = 'vitepress-theme-appearance';

/** トップページのパス */
export const homeOf = ({ base, code }: { base: string; code?: string | undefined }): string =>
  code === undefined ? base : `${base}${code}/`;

/** ページの Markdown のパス（site/llms.ts）。`ja/components/` → `ja/components/index.md` */
export const markdownPath = (path: string): string =>
  `${path === '' || path.endsWith('/') ? `${path}index` : path}.md`;

/** 訳のページのパスから、原文のページのパス */
export const sourcePath = ({ code, path }: Pick<Page, 'code' | 'path'>): string =>
  code === undefined ? path : path.slice(code.length + 1);
