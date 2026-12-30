/** Opens the site on one's own computer: while it is written, or as it was built. */
import { watch } from 'node:fs';
import { join, resolve } from 'node:path';

import { currentChannel, type CurrentChannel } from '../channels';
import type { Docs } from '../config';
import { filesFor, pathIn, serveFrom } from '../files';
import { translationOf } from '../pages';
import { searchEntries, withSynonyms } from '../searchEntries';
import { cacheOf } from './build';
import { bundle } from './bundle';
import { createPages, searchFile } from './pages';
import { siteOf } from './values';

export type ServeOptions = {
  /** The root of the project, where the paths of the config start. Else the folder it runs in. */
  root?: string;
  port?: number;
  channel?: CurrentChannel;
  /**
   * Answers for what the project builds beside the pages. `path` comes after the base of the site. `undefined` leaves the
   * address to the pages.
   */
  fetch?: (path: string, url: URL) => Promise<Response | undefined>;
};

const EVENTS = '__reload';
/** Loads the page again after a change, and also when the server was started again. */
const reloader = (base: string): string =>
  `<script>{let seen=false;const s=new EventSource(${JSON.stringify(base + EVENTS)});s.onmessage=()=>{if(seen)location.reload();seen=true}}</script>`;

/** Says when something in the folder changes. */
function changes(folder: string): () => Response {
  const readers = new Set<ReadableStreamDefaultController<string>>();
  watch(folder, { recursive: true }, () => {
    readers.forEach((reader) => {
      reader.enqueue('data: changed\n\n');
    });
  });
  return () => {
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
}

/**
 * Draws each page when it is opened. A change in the Markdown shows at once. Run it with `bun --watch` to start it again
 * after one in the config or in the components.
 */
export async function serveDocs(docs: Docs, options: ServeOptions = {}): Promise<URL> {
  const { root = process.cwd(), port = 5173, channel, fetch: others } = options;
  const { base } = docs;
  const cache = cacheOf(root);
  const out = join(cache, 'dev');
  const site = await siteOf(docs, root);
  const [assets, pages] = await Promise.all([
    bundle(docs, site, { root, out, cache }),
    createPages(docs, { root, site, channel: channel ?? currentChannel(docs, {}) }),
  ]);
  const events = changes(resolve(root, docs.folder));

  const html = (text: string, status = 200): Response =>
    new Response(
      text.replace('</body>', () => `${reloader(base)}</body>`),
      {
        status,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      },
    );

  async function search(path: string): Promise<Response | undefined> {
    const codes = [undefined, ...Object.keys(docs.translations)];
    if (codes.every((code) => searchFile(docs, code) !== path)) return undefined;
    const files = await pages.list();
    const own = files.filter((file) => searchFile(docs, translationOf(docs, file)?.code) === path);
    // One after the other, with a pause between: a page that is opened meanwhile does not wait for all of them
    const built = await Array.fromAsync(own, async (file) => {
      await Bun.sleep(0);
      return pages.build(file);
    });
    return Response.json(
      built.flatMap(({ page, text }) =>
        withSynonyms(searchEntries(page.path, page.title, text), docs.synonyms, page.code),
      ),
    );
  }

  async function markdown(path: string, files: readonly string[]): Promise<Response> {
    const built = files.includes(path) ? await pages.build(path) : undefined;
    const text = built?.markdown();
    return new Response(text ?? null, {
      status: text === undefined ? 404 : 200,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }

  const server = Bun.serve({
    hostname: 'localhost',
    port,
    idleTimeout: 0,
    async fetch(request) {
      const url = new URL(request.url);
      const path = pathIn(base, url);
      if (path === undefined) return Response.redirect(base);
      if (path === EVENTS) return events();
      const other = await others?.(path, url);
      if (other !== undefined) return other;
      const files = await pages.list();
      if (path.endsWith('.md')) return markdown(path, files);
      const wanted = new Set(filesFor(path).map((file) => file.replace(/\.html$/u, '.md')));
      const file = files.find((one) => wanted.has(one));
      if (file !== undefined) {
        const { draw } = await pages.build(file);
        return html(draw(assets));
      }
      return (
        (await search(path)) ??
        (await serveFrom(out, path, url)) ??
        // The pictures beside the pages
        (await serveFrom(resolve(root, docs.folder), path, url)) ??
        html(pages.missing(assets), 404)
      );
    },
  });
  return new URL(base, server.url);
}

/** Opens the site that `buildDocs` wrote, with the addresses it has when it is published. */
export function previewDocs(
  docs: Docs,
  { root = process.cwd(), port = 4173 }: Pick<ServeOptions, 'root' | 'port'> = {},
): URL {
  const { base } = docs;
  const out = resolve(root, docs.out);
  const server = Bun.serve({
    hostname: 'localhost',
    port,
    async fetch(request) {
      const url = new URL(request.url);
      const path = pathIn(base, url);
      if (path === undefined) return Response.redirect(base);
      const found = await serveFrom(out, path, url);
      return found ?? new Response(Bun.file(join(out, '404.html')), { status: 404 });
    },
  });
  return new URL(base, server.url);
}
