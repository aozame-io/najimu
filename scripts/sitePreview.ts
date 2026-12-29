/** `mise run site:build` で作ったサイトを、公開したときと同じアドレスの形で開く（`mise run site:preview`）。 */
import { join, resolve } from 'node:path';

import { pathIn, serveFrom } from '../site/guide/files';
import { BASE } from '../site/meta';

const dist = resolve(import.meta.dir, '../site/.build/dist');
const { PORT = '4173' } = process.env;

const server = Bun.serve({
  hostname: 'localhost',
  port: Number(PORT),
  async fetch(request) {
    const url = new URL(request.url);
    const path = pathIn(BASE, url);
    if (path === undefined) return Response.redirect(BASE);
    const found = await serveFrom(dist, path, url);
    return found ?? new Response(Bun.file(join(dist, '404.html')), { status: 404 });
  },
});
console.log(new URL(BASE, server.url).href);
