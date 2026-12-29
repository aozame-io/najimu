/** ページの HTML。<head> の中身と、描いた本文と、画面が読む値を 1 枚にする。 */
import { escapeHtml, firstLanguageScript, themeCss } from '@najimu/docs';

import docs from '../docs.config';
import { wordsIn } from '../locales';
import { FAVICON } from '../logo';
import { BASE, FONT_CSS, SITE } from '../meta';
import { DATA, NOT_FOUND, ROOT, type Page } from '../view/page';
import { themeScript } from '../view/theme';

/** 束ねた画面のファイル（サイトを置くパスから） */
export type Assets = {
  script: string;
  styles: string;
  /** トップページと部品の一覧だけが読む、ほかのパッケージの CSS */
  more?: string;
  font: string | undefined;
};

/** 無いページ。`page` の代わりに渡す */
export type Missing = { base: string; title: string };

/** 部品の CSS より後ろに置く */
const THEME = themeCss(docs);

type Attributes = Record<string, string>;
const tag = (name: string, attributes: Attributes): string =>
  `<${name}${Object.entries(attributes)
    .map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${escapeHtml(value)}"`))
    .join('')}>`;

/** `<script>` の中に置く文字。`</script>` で閉じられないようにする */
const inScript = (json: string): string => json.replaceAll('<', String.raw`\u003c`);

/** このページの決まったアドレス */
function addresses(page: Page): string[] {
  const home = SITE + page.base.slice(BASE.length);
  return [
    tag('link', { rel: 'canonical', href: home + page.path }),
    tag('meta', { property: 'og:url', content: home + page.path }),
  ];
}

export function documentOf(page: Page | Missing, body: string, assets: Assets): string {
  const { base, title } = page;
  const isPage = 'path' in page;
  const code = isPage ? page.code : undefined;
  const { lang, description } = wordsIn(code);
  // 直下のほかのチャンネルは、同じページが並ばないように検索に出さない
  const isHidden = !isPage || base !== BASE;
  const head = [
    '<meta charset="utf-8">',
    // `viewport-fit=cover`: Najimu の部品は、切り欠きを避ける余白を自分で持つ
    tag('meta', {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1, viewport-fit=cover',
    }),
    `<title>${escapeHtml(title)} | Najimu</title>`,
    tag('meta', { name: 'description', content: description }),
    // 画面が描かれる前に: 選んである明暗と、来た人の言語
    `<script>${themeScript}</script>`,
    ...(isPage && code === undefined
      ? [`<script>${firstLanguageScript(docs, base)}</script>`]
      : []),
    tag('link', { rel: 'stylesheet', href: base + assets.styles }),
    ...(assets.more === undefined
      ? []
      : [tag('link', { rel: 'stylesheet', href: base + assets.more })]),
    ...(THEME === '' ? [] : [`<style>${THEME}</style>`]),
    // 日本語の書体。scripts/site.ts がビルドの最後に作る（site:dev には無く、端末のフォントになる）
    tag('link', { rel: 'stylesheet', href: base + FONT_CSS }),
    ...(assets.font === undefined
      ? []
      : [
          // 書体を先に取って、読み込み中に文字の形が変わるのを防ぐ
          tag('link', {
            rel: 'preload',
            href: base + assets.font,
            as: 'font',
            type: 'font/woff2',
            crossorigin: '',
          }),
        ]),
    `${tag('script', { type: 'module', src: base + assets.script })}</script>`,
    '<noscript><style>.g-script{display:none!important}</style></noscript>',
    tag('link', { rel: 'icon', href: FAVICON }),
    ...(isHidden ? [tag('meta', { name: 'robots', content: 'noindex' })] : []),
    tag('meta', { property: 'og:type', content: 'website' }),
    tag('meta', { property: 'og:site_name', content: 'Najimu' }),
    tag('meta', { property: 'og:title', content: title }),
    tag('meta', { name: 'twitter:card', content: 'summary' }),
    ...(isPage ? addresses(page) : []),
  ];
  const data = isPage
    ? `<script type="application/json" id="${DATA}">${inScript(JSON.stringify(page))}</script>`
    : '';
  const missing = isPage
    ? ''
    : ` data-${NOT_FOUND.replaceAll(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`)}="${base}"`;
  return `<!doctype html>
<html lang="${lang}" data-najimu-theme="system">
<head>
${head.join('\n')}
</head>
<body${missing}>
<div id="${ROOT}">${body}</div>
${data}
</body>
</html>
`;
}
