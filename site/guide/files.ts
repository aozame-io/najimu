/** 出来上がったサイトの配り方。GitHub Pages と同じに、`.html` と `index.html` を補う。 */
import { join } from 'node:path';

/** `ja/forms` → `ja/forms.html`、`ja/` → `ja/index.html` */
export const filesFor = (path: string): string[] =>
  path === '' || path.endsWith('/') ? [`${path}index.html`] : [path, `${path}.html`];

/** `folder` の中の、アドレスに合うファイル。フォルダーの名前だけなら、末尾に `/` を付けた所へ送る */
export async function serveFrom(folder: string, path: string, url: URL): Promise<Response | null> {
  const files = filesFor(path).map((file) => Bun.file(join(folder, file)));
  const there = await Promise.all(files.map((file) => file.exists()));
  const found = files[there.indexOf(true)];
  if (found !== undefined) return new Response(found);
  if (path.endsWith('/') || !(await Bun.file(join(folder, path, 'index.html')).exists()))
    return null;
  return Response.redirect(`${url.pathname}/${url.search}`, 301);
}

/** アドレスの、サイトを置くパスより後ろ。`..` は URL が片付けている */
export const pathIn = (base: string, url: URL): string | undefined =>
  url.pathname.startsWith(base) ? decodeURIComponent(url.pathname.slice(base.length)) : undefined;
