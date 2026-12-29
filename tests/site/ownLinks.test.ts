/**
 * README と docs/ から、公開したサイト（SITE）とこのリポジトリ（REPO）へ絶対 URL で張ったリンクに、行き先があるか。
 * パッケージの README は npm にも出るので、絶対 URL で書く。docs/ の中の相対リンクは `mise run site:build` が見る。
 */
import { expect, test } from 'bun:test';
import { stat } from 'node:fs/promises';
import { join } from 'node:path';

import { samplePages } from '../../samples/build';
import { slugify } from '../../site/docs';
import { LLMS_FILE } from '../../site/llms';
import { APPS_DIR, CATALOG_DIR, REPO, SITE } from '../../site/meta';

const ROOT = join(import.meta.dir, '../..');

/** サイトのパスの元になる docs/ のページ */
function pageOf(page: string): string {
  if (page === LLMS_FILE) return 'site/llms.ts';
  return `docs/${page === '' || page.endsWith('/') ? `${page}index` : page.replace(/\.html$/u, '')}.md`;
}

/** サンプルアプリのページ。書き出すファイルに無ければ、無いファイルの名前を返す */
const appOf = (page: string): string =>
  samplePages().includes(page === '' || page.endsWith('/') ? `${page}index.html` : page)
    ? 'samples'
    : `samples/${page}`;

/** リンクの行き先のファイルかフォルダ（リポジトリからのパス）。自分たちのものでなければ undefined */
function targetOf(url: string): string | undefined {
  const [path = ''] = url.split(/[?#]/u);
  if (path.startsWith(SITE)) {
    // `main/` や `alpha/` はまだ正式に出していない版の置き場所で、中は直下と同じ
    const page = path.slice(SITE.length).replace(/^(?:main|alpha|beta|rc)\//u, '');
    if (page.startsWith(`${CATALOG_DIR}/`)) return 'packages/catalog';
    if (page.startsWith(`${APPS_DIR}/`)) return appOf(page.slice(APPS_DIR.length + 1));
    return pageOf(page);
  }
  return new RegExp(`^${RegExp.escape(REPO)}/(?:blob|tree)/main/(?<file>.+)`, 'u').exec(path)
    ?.groups?.['file'];
}

const headings = (markdown: string): string[] =>
  [...markdown.matchAll(/^#{1,6} (?<text>.+)$/gmu)].map(({ groups }) => {
    const text = groups?.['text'] ?? '';
    // 訳の見出しは、原文と同じ id を `{#…}` で書いている
    return /\{#(?<id>[^}]+)\}$/u.exec(text)?.groups?.['id'] ?? slugify(text.replaceAll('`', ''));
  });

async function isDead(url: string): Promise<boolean> {
  const target = targetOf(url);
  if (target === undefined) return false;
  const path = join(ROOT, target);
  const found = await stat(path).catch(() => undefined);
  if (found === undefined) return true;
  const hash = url.split('#')[1];
  if (hash === undefined || !target.endsWith('.md')) return false;
  return !headings(await Bun.file(path).text()).includes(decodeURIComponent(hash));
}

const deadLinks = async (markdown: string): Promise<string[]> => {
  const urls = [...markdown.matchAll(/https:\/\/[^\s<>()"'`]+/gu)].map(([url]) =>
    url.replace(/[.,:;]+$/u, ''),
  );
  const dead = await Promise.all(urls.map(isDead));
  return urls.filter((_, i) => dead[i] === true);
};

test.each([
  [`${SITE}ui/icons`],
  [`${SITE}ja/no-such-page`],
  [`${SITE}install#no-such-heading`],
  [`${SITE}apps/no-such-app/`],
  [`${REPO}/blob/main/docs/ui/street-map.md`],
])('行き先の無いリンクを挙げる: %s', async (url) => {
  expect(await deadLinks(`See [the guide](${url}), or <${url}>.`)).toEqual([url, url]);
});

test.each([
  [SITE],
  [`${SITE}icons`],
  [`${SITE}ja/components/`],
  [`${SITE}main/theming#light-and-dark`],
  [`${SITE}alpha/llms.txt`],
  [`${SITE}alpha/catalog/`],
  [`${SITE}ja/install#nextjs-and-server-components`],
  [`${SITE}catalog/?path=/docs/a`],
  [`${SITE}apps/`],
  [`${SITE}apps/cafe/?look=neon&lang=ja`],
  [`${SITE}apps/library/zh/paper-light.html`],
  [`${REPO}/tree/main/packages/ui#readme`],
  [`${REPO}/releases`],
  ['https://example.com/ui/icons'],
])('行き先のあるリンクと、よそのサイトは挙げない: %s', async (url) => {
  expect(await deadLinks(`See ${url}.`)).toEqual([]);
});

test('README と docs/ のリンクに行き先がある', async () => {
  const globs = ['README.md', 'packages/*/README.md', 'docs/**/*.md'];
  const listed = await Promise.all(
    globs.map((glob) => Array.fromAsync(new Bun.Glob(glob).scan({ cwd: ROOT }))),
  );
  const files = listed.flat();
  expect(files).toContain('packages/icons/README.md');
  expect(files).toContain('docs/ja/index.md');
  const found = await Promise.all(
    files.toSorted().map(async (file) => {
      const dead = await deadLinks(await Bun.file(join(ROOT, file)).text());
      return dead.map((url) => `${file}: ${url}`);
    }),
  );
  expect(found.flat()).toEqual([]);
});
