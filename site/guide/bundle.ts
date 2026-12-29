/** 画面のスクリプトと CSS と書体を束ねる。 */
import { mkdir, rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

import type { Assets } from './document';

const FOLDER = 'assets';
const THEME = resolve(import.meta.dir, '../../packages/theme/src');
const FONTS = join(THEME, 'tokens/fonts.css');

/** 中身が変わったときだけ変わる名前 */
const named = (name: string, content: ArrayBuffer | string, type: string): string =>
  `${FOLDER}/${name}-${Bun.hash(content).toString(36)}.${type}`;

/**
 * Najimu の書体（英字）。Bun は CSS の中の書体を文字にして埋め込むので（1.5.0）、ここで別のファイルに置く。
 * 本文より先に届かなくてよく、変わることもほとんど無い。
 */
async function writeFonts(dist: string): Promise<{ css: string; sans: string | undefined }> {
  const css = await Bun.file(FONTS).text();
  const files = await Promise.all(
    [...css.matchAll(/url\("(?<path>[^"]+)"\)/gu)].map(async ({ 0: written, groups }) => {
      const source = resolve(FONTS, '..', groups?.['path'] ?? '');
      const content = await Bun.file(source).arrayBuffer();
      const name = /(?<name>[\w-]+)\.woff2$/u.exec(source)?.groups?.['name'] ?? '';
      const path = named(name, content, 'woff2');
      await Bun.write(join(dist, path), content);
      return { written, path };
    }),
  );
  return {
    css: files.reduce(
      (all, { written, path }) => all.replace(written, `url("./${relative(FOLDER, path)}")`),
      css,
    ),
    sans: files.map(({ path }) => path).find((path) => path.includes('/najimu-sans-')),
  };
}

/** 部品の CSS より前に置く、Najimu のトークン。後ろだと、端末に合わせた暗い画面の色が明るい色で上書きされる */
async function tokensCss(): Promise<string> {
  const { outputs } = await Bun.build({ entrypoints: [join(THEME, 'tokens.css')], minify: true });
  return (await outputs[0]?.text()) ?? '';
}

/** 画面の CSS に、もう入っているもの */
const KNOWN = /\/packages\/(?:core|theme|ui)\/.*\.css$/u;

/** `entry` の読む CSS のうち、画面の CSS に無いもの（グラフ、チャットなど）。トップページと部品の一覧だけが読む */
export async function bundleMore(dist: string, entry: string): Promise<string> {
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    minify: true,
    plugins: [
      {
        name: 'known-styles',
        setup(build) {
          build.onLoad({ filter: KNOWN }, () => ({ contents: '', loader: 'css' }));
        },
      },
    ],
  });
  const sheets = outputs.filter(({ path }) => path.endsWith('.css'));
  const texts = await Promise.all(sheets.map((sheet) => sheet.text()));
  const css = texts.join('\n');
  const path = named('more', css, 'css');
  await Bun.write(join(dist, path), css);
  return path;
}

/** `dist` に書いて、ページから読むものを返す */
export async function bundleView(dist: string): Promise<Assets> {
  await mkdir(join(dist, FOLDER), { recursive: true });
  const [{ outputs }, fonts, tokens] = await Promise.all([
    Bun.build({
      entrypoints: [resolve(import.meta.dir, '../view/client.tsx')],
      outdir: join(dist, FOLDER),
      minify: true,
      splitting: true,
      naming: '[name]-[hash].[ext]',
      define: { 'process.env.NODE_ENV': '"production"' },
    }),
    writeFonts(dist),
    tokensCss(),
  ]);
  const paths = outputs.map((output) => ({ kind: output.kind, path: relative(dist, output.path) }));
  const script = paths.find(({ kind }) => kind === 'entry-point')?.path;
  const sheets = paths.map(({ path }) => path).filter((path) => path.endsWith('.css'));
  const main = sheets.find((path) => path.startsWith(`${FOLDER}/client-`));
  if (script === undefined || main === undefined) throw new Error('client.tsx を束ねられない');
  // 後から読むスクリプト（アイコンの一覧）の CSS も、同じものが main に入っている
  const view = await Bun.file(join(dist, main)).text();
  const css = [fonts.css, tokens, view].join('\n');
  await Promise.all(sheets.map((path) => rm(join(dist, path))));
  const styles = named('guide', css, 'css');
  await Bun.write(join(dist, styles), css);
  return { script, styles, font: fonts.sans };
}
