/** Serves a built site as GitHub Pages does: `.html` and `index.html` can be left out. */
import { join } from 'node:path';

/** `ja/forms` → `ja/forms.html`、`ja/` → `ja/index.html` */
export const filesFor = (path: string): string[] =>
  path === '' || path.endsWith('/') ? [`${path}index.html`] : [path, `${path}.html`];

/** The file in `folder` for an address. The name of a folder alone is sent on to the one with a `/`. */
export async function serveFrom(folder: string, path: string, url: URL): Promise<Response | null> {
  const files = filesFor(path).map((file) => Bun.file(join(folder, file)));
  const there = await Promise.all(files.map((file) => file.exists()));
  const found = files[there.indexOf(true)];
  if (found !== undefined) return new Response(found);
  if (path.endsWith('/') || !(await Bun.file(join(folder, path, 'index.html')).exists()))
    return null;
  return Response.redirect(`${url.pathname}/${url.search}`, 301);
}

/** The address after the base of the site. `URL` has already solved every `..`. */
export const pathIn = (base: string, url: URL): string | undefined =>
  url.pathname.startsWith(base) ? decodeURIComponent(url.pathname.slice(base.length)) : undefined;
