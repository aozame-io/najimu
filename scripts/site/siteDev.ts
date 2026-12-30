/**
 * ガイドを開く（`mise run site:dev`）。ページは開くたびに docs/ から描く。docs/ を直すとページが、apps/site/ や部品を
 * 直すとサーバーごと（`bun --watch`）読み直される。動く見本は、初めて見たときに 1 回だけ束ねる。
 */
import { join, resolve } from 'node:path';

import { serveDocs, serveFrom } from '@najimu/docs';

import { currentChannel } from '../../apps/site/channels';
import config from '../../apps/site/docs.config';
import { previews } from '../../apps/site/guide/previews';
import { EXAMPLES_DIR, VIDEO_DIR } from '../../apps/site/meta';
import { buildExamples } from '../../apps/site/ui/examples';

const root = resolve(import.meta.dir, '../..');
const cache = join(root, 'apps/site/.build/cache');
const { PORT = '5173' } = process.env;

let examples: Promise<unknown> | undefined;

/** 動く見本と説明動画だけ、ここで答える */
async function answer(path: string, url: URL): Promise<Response | undefined> {
  if (path.startsWith(`${VIDEO_DIR}/`))
    return (
      (await serveFrom(join(root, 'apps/site/video'), path.slice(VIDEO_DIR.length + 1), url)) ??
      new Response(null, { status: 404 })
    );
  if (!path.startsWith(`${EXAMPLES_DIR}/`)) return undefined;
  const outdir = join(cache, EXAMPLES_DIR);
  await (examples ??= buildExamples(join(root, 'docs'), outdir, join(cache, 'ui-examples-source')));
  const found = await serveFrom(outdir, path.slice(EXAMPLES_DIR.length + 1), url);
  return found ?? new Response(null, { status: 404 });
}

await previews();
const url = await serveDocs(config, {
  root,
  port: Number(PORT),
  channel: currentChannel(process.env),
  fetch: answer,
});
console.log(url.href);
