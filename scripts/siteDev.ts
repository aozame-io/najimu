/**
 * ガイドを開く（`mise run site:dev`）。ページは開くたびに docs/ から描く。docs/ を直すとページが、site/ や部品を
 * 直すとサーバーごと（`bun --watch`）読み直される。動く見本は、初めて見たときに 1 回だけ束ねる。
 */
import { watch } from 'node:fs';
import { join, resolve } from 'node:path';

import { currentChannel } from '../site/channels';
import { bundleMore, bundleView } from '../site/guide/bundle';
import { filesFor, pathIn, serveFrom } from '../site/guide/files';
import { createGuide, searchFile } from '../site/guide/pages';
import { searchEntries } from '../site/guide/searchEntries';
import { LOCALES } from '../site/locales';
import { BASE, EXAMPLES_DIR } from '../site/meta';
import { buildExamples } from '../site/ui/examples';

const root = resolve(import.meta.dir, '..');
const docs = join(root, 'docs');
const cache = join(root, 'site/.build/cache');
const out = join(cache, 'dev');
const { PORT = '5173' } = process.env;

const guide = await createGuide(docs, currentChannel(process.env), join(cache, 'previews'));
const view = await bundleView(out);
const assets = { ...view, more: await bundleMore(out, guide.more) };

const EVENTS = '__reload';
/** 直したら読み直す。サーバーが起き直したときも、つながり直した所で読み直す */
const RELOAD = `<script>{let seen=false;const s=new EventSource(${JSON.stringify(BASE + EVENTS)});s.onmessage=()=>{if(seen)location.reload();seen=true}}</script>`;

const readers = new Set<ReadableStreamDefaultController<string>>();
watch(docs, { recursive: true }, () => {
  readers.forEach((reader) => {
    reader.enqueue('data: changed\n\n');
  });
});
const events = (): Response => {
  let own: ReadableStreamDefaultController<string> | undefined;
  const stream = new ReadableStream<string>({
    start(controller) {
      own = controller;
      readers.add(controller);
      controller.enqueue('data: open\n\n');
    },
    cancel() {
      if (own !== undefined) readers.delete(own);
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
};

let examples: Promise<unknown> | undefined;

async function search(path: string): Promise<Response | undefined> {
  const code = [undefined, ...Object.keys(LOCALES)].find((one) => searchFile(one) === path);
  if (searchFile(code) !== path) return undefined;
  const names = await guide.list();
  const pages = await Promise.all(names.map(guide.build));
  const own = pages.filter(({ page }) => page.code === code);
  return Response.json(own.flatMap(({ page, text }) => searchEntries(page.path, page.title, text)));
}

const html = (text: string, status = 200): Response =>
  new Response(text.replace('</body>', `${RELOAD}</body>`), {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });

const server = Bun.serve({
  hostname: 'localhost',
  port: Number(PORT),
  idleTimeout: 0,
  async fetch(request) {
    const url = new URL(request.url);
    const path = pathIn(BASE, url);
    if (path === undefined) return Response.redirect(BASE);
    if (path === EVENTS) return events();
    if (path.startsWith(`${EXAMPLES_DIR}/`)) {
      const outdir = join(cache, EXAMPLES_DIR);
      await (examples ??= buildExamples(docs, outdir, join(cache, 'ui-examples-source')));
      const found = await serveFrom(outdir, path.slice(EXAMPLES_DIR.length + 1), url);
      return found ?? new Response(null, { status: 404 });
    }
    const names = await guide.list();
    if (path.endsWith('.md')) {
      const built = names.includes(path) ? await guide.build(path) : undefined;
      const text = built?.markdown();
      return new Response(text ?? null, {
        status: text === undefined ? 404 : 200,
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
      });
    }
    const wanted = new Set(filesFor(path).map((file) => file.replace(/\.html$/u, '.md')));
    const name = names.find((one) => wanted.has(one));
    if (name !== undefined) {
      const { draw } = await guide.build(name);
      return html(draw(assets));
    }
    return (
      (await search(path)) ?? (await serveFrom(out, path, url)) ?? html(guide.missing(assets), 404)
    );
  },
});
console.log(new URL(BASE, server.url).href);
