/** サンプルアプリを組み立てて出す（`bun apps/samples/serve.ts <ポート>`）。`mise run dev:samples` と e2e/ の試験が起こす。 */
import { join, normalize } from 'node:path';

import { packAll } from '../../scripts/library/packAll';
import { buildSamples } from './build';

const port = Number(process.argv[2]);
if (!Number.isInteger(port)) throw new Error('usage: serve.ts <port>');

// react が見つかるように、リポジトリの中に置く
const out = join(import.meta.dir, '../../e2e/.out/samples');
const packed = join(out, 'packed');
const site = join(out, 'site');
await packAll(packed);
await buildSamples(join(site, 'apps'), packed);

Bun.serve({
  port,
  hostname: 'localhost',
  async fetch(request) {
    const path = normalize(new URL(request.url).pathname);
    const file = Bun.file(join(site, path.endsWith('/') ? `${path}index.html` : path));
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 });
  },
});
// oxlint-disable-next-line no-console -- 起こした人に、開く URL を伝える
console.log(`http://localhost:${String(port)}/apps/`);
