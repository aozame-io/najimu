/** ドキュメントサイト（`mise run site:dev`）。ページは docs/ の Markdown をそのまま使う。 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { defineConfig, type DefaultTheme, type LocaleConfig } from 'vitepress';

import { currentChannel } from '../channels';
import { EXCLUDED, joinCjkLines, readSidebar, siteHref, slugify } from '../docs';
import { firstLanguageScript } from '../firstLanguage';
import { ENGLISH, LOCALES, translationOf, type Locale } from '../locales';
import { APPS_DIR, BASE, CATALOG_DIR, FONT_CSS, REPO, SITE } from '../meta';
import { isCurrent } from '../translations';
import { examplesInDev } from '../ui/examples';
import { withUi } from '../ui/markdown';
import { describeUi, type Described } from '../ui/props';

const docs = resolve(import.meta.dirname, '../../docs');
const channel = currentChannel(process.env);
/** Najimu の props。型を読むのに 1 秒ほどかかるので、表のあるページを出すときまで待つ */
let described: ReadonlyMap<string, Described> | undefined;
/** このビルドを置く URL */
const home = SITE + channel.path;
const icon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='4' fill='%235b5bd6'/%3E%3Cpath d='M8 3 13 8 8 13 3 8Z' fill='white'/%3E%3C/svg%3E";

/** 既定のテーマの設定に、ページの上の断り書き（theme/index.ts が出す）を足したもの */
export type ThemeConfig = DefaultTheme.Config & {
  notice: ReturnType<typeof currentChannel>['notice'];
};

const NOINDEX: [string, Record<string, string>] = ['meta', { name: 'robots', content: 'noindex' }];

/** markdown-it に VitePress が渡す env から、docs/ からのパスを取る（env の型は any。見出しだけを読む回には無い） */
function pagePath(env: unknown): string | undefined {
  return typeof env === 'object' && env !== null && 'relativePath' in env
    ? String(env.relativePath)
    : undefined;
}

const nav = ({ nav: text }: Pick<Locale, 'nav'>, code?: string): DefaultTheme.NavItem[] => {
  const base = code === undefined ? '/' : `/${code}/`;
  return [
    {
      text: text.guide,
      link: `${base}introduction`,
      activeMatch: `^${base}(?!components/|screens/|icons|$)`,
    },
    { text: text.components, link: `${base}components/`, activeMatch: `^${base}components/` },
    { text: text.icons, link: `${base}icons` },
    {
      text: text.samples,
      link: `/${APPS_DIR}/${code === undefined ? '' : `?lang=${code}`}`,
      target: '_self',
    },
    { text: text.catalog, link: `/${CATALOG_DIR}/`, target: '_self' },
    ...(channel.menu.length > 1 ? [{ text: channel.label, items: channel.menu }] : []),
  ];
};

async function translated(): Promise<LocaleConfig<DefaultTheme.Config>> {
  const entries = Object.entries(LOCALES).map(async ([code, locale]) => {
    const themeConfig: DefaultTheme.Config = {
      ...locale.theme,
      nav: nav(locale, code),
      sidebar: await readSidebar(docs, code),
    };
    const { label, lang, description } = locale;
    return [code, { label, lang, description, themeConfig }] as const;
  });
  return Object.fromEntries(await Promise.all(entries));
}

/**
 * 検索の索引と検索語を単語に分ける。VitePress の既定は空白と記号で切るだけなので、日本語・中国語は
 * 1 文がまるごと 1 語になって途中の語で当たらない。漢字・かなの続きは 2 文字ずつに分ける。
 * 文字列にしてブラウザにも渡されるので、外の変数を使わない。
 */
function tokenize(text: string): string[] {
  return text.split(/[\n\r\p{Z}\p{P}]+/u).flatMap((word) =>
    word.split(/([\p{sc=Han}\p{sc=Hira}\p{sc=Kana}ー々]+)/u).flatMap((part, index) => {
      if (index % 2 === 0) return part === '' ? [] : [part];
      const pairs = Array.from(part.matchAll(/(?=(..))/gu), ([, pair]) => pair ?? '');
      return pairs.length === 0 ? [part] : pairs;
    }),
  );
}

export default defineConfig<ThemeConfig>({
  title: 'Najimu',
  description: ENGLISH.description,
  lang: ENGLISH.lang,
  locales: { root: { label: ENGLISH.label }, ...(await translated()) },
  base: BASE + channel.path,
  srcDir: docs,
  srcExclude: EXCLUDED,
  cleanUrls: true,
  ignoreDeadLinks: 'localhostLinks',
  lastUpdated: true,
  // 検索には直下だけを出す（同じページがチャンネルの数だけ並ばないように）
  ...(channel.path === '' ? { sitemap: { hostname: SITE } } : {}),
  head: [
    ['link', { rel: 'icon', href: icon }],
    // 日本語の書体。scripts/site.ts がビルドの最後に作る（site:dev には無く、端末のフォントになる）
    ['link', { rel: 'stylesheet', href: `${BASE}${channel.path}${FONT_CSS}` }],
    ['meta', { property: 'og:type', content: 'website' }],
    ...(channel.path === '' ? [] : [NOINDEX]),
  ],
  /** 原文が変わって古くなった訳に印を付ける（テーマがページの上に知らせを出す） */
  async transformPageData({ relativePath }) {
    const translation = translationOf(relativePath);
    if (translation === undefined) return undefined;
    const [source, text] = await Promise.all(
      [translation.source, relativePath].map((page) => readFile(resolve(docs, page), 'utf8')),
    );
    const outdated = !isCurrent(source ?? '', text ?? '');
    return outdated ? { frontmatter: { outdated } } : undefined;
  },
  transformHead({ pageData, assets }) {
    const path = pageData.relativePath.replace(/(?:(^|\/)index)?\.md$/u, '$1');
    // 書体を先に取って、読み込み中に文字の形が変わるのを防ぐ
    const fonts = assets.filter((file) => /najimu-sans\.[\w-]+\.woff2$/u.test(file));
    // 英語のページだけ。404 には、飛ばす先の訳が無い
    const english =
      pageData.relativePath !== '404.md' && translationOf(pageData.relativePath) === undefined;
    const script = firstLanguageScript(BASE + channel.path, Object.keys(LOCALES));
    return [
      ...(english
        ? [['script', {}, script] satisfies [string, Record<string, string>, string]]
        : []),
      ...fonts.map((href): [string, Record<string, string>] => [
        'link',
        { rel: 'preload', href, as: 'font', type: 'font/woff2', crossorigin: '' },
      ]),
      ['meta', { property: 'og:site_name', content: 'Najimu' }],
      ['meta', { name: 'twitter:card', content: 'summary' }],
      ['link', { rel: 'canonical', href: home + path }],
      ['meta', { property: 'og:title', content: pageData.title }],
      ['meta', { property: 'og:url', content: home + path }],
    ];
  },
  vite: { plugins: [examplesInDev(docs, resolve(import.meta.dirname, 'cache'))] },
  markdown: {
    languageAlias: { svg: 'xml' },
    anchor: { slugify },
    config(md) {
      // VitePress がリンクを読み替える前に、docs/ の外を指すものとカタログの行き先を直す
      md.core.ruler.push('najimu-docs', (state) => {
        const page = pagePath(state.env);
        if (page !== undefined) {
          state.tokens = withUi(
            page,
            state.tokens,
            () => (described ??= describeUi()),
            (html) => Object.assign(new state.Token('html_block', '', 0), { content: html }),
          );
        }
        if (translationOf(page ?? '') !== undefined) {
          state.tokens.forEach(({ children }) => {
            joinCjkLines(children ?? []);
          });
        }
        state.tokens
          .flatMap((block) => block.children ?? [])
          .forEach((token) => {
            // `style={{ … }}` のようなコードを Vue の式として読ませない
            if (token.type === 'code_inline') token.attrSet('v-pre', '');
            const href = token.type === 'link_open' ? token.attrGet('href') : null;
            const to =
              typeof href === 'string' && page !== undefined ? siteHref(page, href) : undefined;
            if (to === undefined) return;
            token.attrSet('href', to);
            // カタログはこのサイトのページではないので、サイト内の画面遷移に乗せない
            token.attrSet('target', to.startsWith('/') ? '_self' : '_blank');
          });
      });
    },
  },
  themeConfig: {
    notice: channel.notice,
    nav: nav(ENGLISH),
    sidebar: await readSidebar(docs),
    outline: [2, 3],
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: { tokenize } },
        locales: Object.fromEntries(
          Object.entries(LOCALES).map(([code, { search }]) => [code, { translations: search }]),
        ),
      },
    },
    socialLinks: [
      { icon: 'github', link: REPO },
      { icon: 'npm', link: 'https://www.npmjs.com/package/@najimu/ui' },
    ],
    footer: { message: 'Released under the MIT License.' },
  },
});
