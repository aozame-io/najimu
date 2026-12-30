/**
 * 公開済みの版のカタログのタブに、Najimu のロゴを出す（scripts/site/siteChannels.ts）。
 * 0.2.0-alpha.5 までのタグのカタログは、Soroe のアイコンで組み上がる。タグは変えられないので、組んだ後の HTML を直す。
 */
import { FAVICON } from './logo';

export const withNajimuIcon = (html: string): string =>
  new HTMLRewriter()
    .on('link[rel~="icon"]', {
      element: (link) => {
        link.setAttribute('href', FAVICON);
      },
    })
    .transform(html);
