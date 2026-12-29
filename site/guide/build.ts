/** ガイドの全ページと、検索のファイルと、sitemap を `dist` に書く。 */
import { rm } from 'node:fs/promises';
import { join } from 'node:path';

import { searchEntries, sitemapOf } from '@najimu/docs';

import type { currentChannel } from '../channels';
import docsConfig from '../docs.config';
import { LOCALES } from '../locales';
import { markdownPath } from '../view/page';
import { bundleMore, bundleView } from './bundle';
import { createGuide, searchFile } from './pages';

export async function buildGuide(
  docs: string,
  dist: string,
  channel: ReturnType<typeof currentChannel>,
  temp: string,
): Promise<void> {
  await rm(dist, { recursive: true, force: true });
  const [view, guide] = await Promise.all([bundleView(dist), createGuide(docs, channel, temp)]);
  const assets = { ...view, more: await bundleMore(dist, guide.more) };
  const names = await guide.list();
  const pages = await Promise.all(names.map(guide.build));
  await Promise.all(
    pages.flatMap(({ file, page, draw, markdown }) => {
      const text = markdown();
      return [
        Bun.write(join(dist, file), draw(assets)),
        ...(text === undefined ? [] : [Bun.write(join(dist, markdownPath(page.path)), text)]),
      ];
    }),
  );
  await Bun.write(join(dist, '404.html'), guide.missing(assets));
  await Promise.all(
    [undefined, ...Object.keys(LOCALES)].map((code) => {
      const entries = pages
        .filter(({ page }) => page.code === code)
        .flatMap(({ page, text }) => searchEntries(page.path, page.title, text));
      return Bun.write(join(dist, searchFile(code)), JSON.stringify(entries));
    }),
  );
  // 検索エンジンには直下だけを出す（同じページがチャンネルの数だけ並ばないように）
  if (channel.path !== '') return;
  await Bun.write(
    join(dist, 'sitemap.xml'),
    sitemapOf(
      docsConfig,
      pages.map(({ page }) => page),
    ),
  );
}
