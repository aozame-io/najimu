/** Writes the English guide into a package, for an AI that reads `node_modules`. */
import { join, resolve } from 'node:path';

import { guideTexts } from '@najimu/docs';

import config from '../../apps/site/docs.config';
import { SITE } from '../../apps/site/meta';

/** Where the site has this version: a prerelease is beside the release. */
const urlOf = (version: string): string => {
  const channel = /-(?<channel>[a-z]+)/u.exec(version)?.groups?.['channel'];
  return channel === undefined ? SITE : `${SITE}${channel}/`;
};

export async function writeGuide(outdir: string, version: string): Promise<void> {
  const texts = await guideTexts(config, {
    version,
    url: urlOf(version),
    root: resolve(import.meta.dirname, '../..'),
  });
  await Promise.all(
    Array.from(texts, ([file, text]) => Bun.write(join(outdir, 'docs', file), text)),
  );
}
