/**
 * カタログのページや見本（`<SITE>catalog/?path=/story/…`）へのリンクのうち、行き先が無いもの。
 * 見本の id はカタログをビルドして初めて決まるので、サイトのビルドで見る。ほかのリンクは tests/site/ownLinks.test.ts が見る。
 */
import { CATALOG_DIR, SITE } from './meta';

const LINK = new RegExp(
  `${RegExp.escape(`${SITE}${CATALOG_DIR}/?path=/`)}(?:docs|story)/(?<id>[\\w-]+)`,
  'gu',
);

/** `texts` はファイルの名前 → Markdown、`entries` はカタログにあるページと見本の id */
export const deadCatalogLinks = (
  texts: ReadonlyMap<string, string>,
  entries: ReadonlySet<string>,
): string[] =>
  [...texts].flatMap(([file, text]) =>
    [...text.matchAll(LINK)]
      .filter(({ groups }) => !entries.has(groups?.['id'] ?? ''))
      .map(([link]) => `${file} の ${link} の行き先が無い`),
  );
