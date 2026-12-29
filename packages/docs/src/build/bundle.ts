/** The script, the CSS and the fonts of the pages. */
import { mkdir, rm } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { BunPlugin } from 'bun';

import { localized, type Docs } from '../config';
import { runtimeFile } from '../meaning/model';
import { pageIsland } from '../view/island';
import type { Site } from '../view/site';

/** The files of the bundle, from the path of the build. */
export type Assets = {
  script: string;
  styles: string;
  /** Loaded before the text shows, so that its letters do not change. */
  font: string | undefined;
  /** The picture for links to the site, by the key of the language. A whole address where the config has one. */
  images: Readonly<Record<string, string>>;
  /** The CSS that only some pages have. */
  more: readonly { path: string; isFor: (page: string) => boolean }[];
};

const FOLDER = 'assets';
const CLIENT = 'client';
/** By its name in the package: this file may be in a bundle. */
const VIEW = fileURLToPath(import.meta.resolve('@najimu/docs/view'));
const MEANING = fileURLToPath(import.meta.resolve('@najimu/docs/meaning'));

/** Changes only with the content. */
const named = (name: string, content: ArrayBuffer | string, type: string): string =>
  `${FOLDER}/${name}-${Bun.hash(content).toString(36)}.${type}`;

/**
 * The typeface of Najimu. Bun puts the fonts of a stylesheet into it as text (1.5.0), so they are written here: they are
 * not needed before the text, and hardly ever change.
 */
async function writeFonts(out: string): Promise<{ css: string; sans: string | undefined }> {
  const file = fileURLToPath(import.meta.resolve('@najimu/theme/fonts.css'));
  const css = await Bun.file(file).text();
  const fonts = await Promise.all(
    [...css.matchAll(/url\("(?<path>[^"]+)"\)/gu)].map(async ({ 0: written, groups }) => {
      const source = resolve(dirname(file), groups?.['path'] ?? '');
      const content = await Bun.file(source).arrayBuffer();
      const name = basename(source, '.woff2');
      const path = named(name, content, 'woff2');
      await Bun.write(join(out, path), content);
      return { written, path };
    }),
  );
  return {
    css: fonts.reduce(
      (all, { written, path }) => all.replace(written, `url("./${relative(FOLDER, path)}")`),
      css,
    ),
    sans: fonts.map(({ path }) => path).find((path) => path.includes('/najimu-sans-')),
  };
}

/** What the services that show it can read. SVG is not among it. */
const PICTURE = /^\.(?:png|jpe?g|webp)$/u;

async function writeImages({ image, code, translations }: Docs, root: string, out: string) {
  if (image === undefined) return {};
  const all = [code, ...Object.keys(translations)].map(async (key) => {
    const file = localized(image, key, code);
    if (/^https?:/u.test(file)) return [key, file] as const;
    const type = extname(file).toLowerCase();
    if (!PICTURE.test(type)) throw new Error(`image: ${file} must be a .png, .jpg or .webp`);
    const source = Bun.file(resolve(root, file));
    if (!(await source.exists())) throw new Error(`image: there is no ${file}`);
    const content = await source.arrayBuffer();
    const path = named(basename(file, extname(file)), content, type.slice(1));
    await Bun.write(join(out, path), content);
    return [key, path] as const;
  });
  return Object.fromEntries(await Promise.all(all));
}

/** A value as code. What ends a script or a line in a string is written as an escape. */
const literal = (value: unknown): string =>
  JSON.stringify(value).replaceAll(
    /[<>\u2028\u2029]/gu,
    (sign) => `\\u${(sign.codePointAt(0) ?? 0).toString(16).padStart(4, '0')}`,
  );

type Client = { root: string; meaning: string | undefined };

/** The script that starts the pages, with the config and the files of the project in it. */
function clientOf(docs: Docs, site: Site, { root, meaning }: Client): string {
  const load = (file: string): string => `() => import(${literal(resolve(root, file))})`;
  const islands = [
    ...Object.entries(docs.blocks),
    ...Object.entries(docs.pages).map(([page, given]) => [pageIsland(page), given] as const),
  ].flatMap(([name, given]) =>
    typeof given === 'string' ? [`${literal(name)}: ${load(given)},`] : [],
  );
  const styles = docs.styles.filter(({ pages }) => pages === undefined);
  return [
    `import { start } from ${literal(VIEW)};`,
    ...styles.map(({ file }) => `import ${literal(resolve(root, file))};`),
    `start(${literal(site)}, {`,
    `islands: {\n${islands.join('\n')}\n},`,
    ...(docs.searchMore === undefined ? [] : [`more: ${load(docs.searchMore)},`]),
    ...(meaning === undefined ? [] : [`meaning: ${JSON.stringify(meaning)},`]),
    '});',
    '',
  ].join('\n');
}

type Options = {
  /** The root of the project, where the paths of the config start. */
  root: string;
  out: string;
  /** For files on the way. In the project, so that they find its packages. */
  cache: string;
  /** With the search by meaning, whose other files `writeMeaning` writes. */
  meaning?: boolean;
};

/** The worker of the search by meaning. Apart from the rest: hardly any page needs it. */
async function writeWorker(out: string): Promise<string> {
  // Says what to install where it is not there, which Bun would not
  runtimeFile();
  const { outputs } = await Bun.build({ entrypoints: [MEANING], minify: true });
  const script = (await outputs[0]?.text()) ?? '';
  const path = named('meaning', script, 'js');
  await Bun.write(join(out, path), script);
  return path;
}

/** Notes which CSS a bundle has, or leaves out what is noted already. */
const cssPlugin = (known: Set<string>, isKnown: boolean): BunPlugin => ({
  name: 'known-styles',
  setup(build) {
    build.onLoad({ filter: /\.css$/u }, ({ path }) => {
      if (isKnown) return known.has(path) ? { contents: '', loader: 'css' } : undefined;
      known.add(path);
      return undefined;
    });
  },
});

/** Writes everything the pages load. */
export async function bundle(docs: Docs, site: Site, options: Options): Promise<Assets> {
  const { root, out, cache } = options;
  const entry = join(cache, `${CLIENT}.ts`);
  await mkdir(join(out, FOLDER), { recursive: true });
  const meaning = options.meaning === true ? await writeWorker(out) : undefined;
  await Bun.write(entry, clientOf(docs, site, { root, meaning }));
  const known = new Set<string>();
  const [{ outputs }, fonts, images] = await Promise.all([
    Bun.build({
      entrypoints: [entry],
      root,
      outdir: join(out, FOLDER),
      minify: true,
      splitting: true,
      naming: '[name]-[hash].[ext]',
      define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [cssPlugin(known, false)],
    }),
    writeFonts(out),
    writeImages(docs, root, out),
  ]);
  const paths = outputs.map((output) => ({ kind: output.kind, path: relative(out, output.path) }));
  const script = paths.find(({ kind }) => kind === 'entry-point')?.path;
  const sheets = paths.map(({ path }) => path).filter((path) => path.endsWith('.css'));
  const main = sheets.find((path) => path.startsWith(`${FOLDER}/${CLIENT}-`));
  if (script === undefined || main === undefined) throw new Error('the script was not built');
  // The CSS of what is loaded later is in the main file too
  const css = [fonts.css, await Bun.file(join(out, main)).text()].join('\n');
  await Promise.all(sheets.map((path) => rm(join(out, path))));
  const styles = named('guide', css, 'css');
  await Bun.write(join(out, styles), css);
  const more = await Promise.all(
    docs.styles.flatMap(({ file, pages }) =>
      pages === undefined ? [] : [bundleMore(resolve(root, file), pages, { root, out, known })],
    ),
  );
  return { script, styles, font: fonts.sans, images, more };
}

/** CSS for some pages, without what every page has. */
async function bundleMore(
  file: string,
  pages: readonly string[],
  { root, out, known }: { root: string; out: string; known: Set<string> },
): Promise<Assets['more'][number]> {
  const { outputs } = await Bun.build({
    entrypoints: [file],
    root,
    minify: true,
    plugins: [cssPlugin(known, true)],
  });
  const sheets = outputs.filter(({ path }) => path.endsWith('.css'));
  const texts = await Promise.all(sheets.map((sheet) => sheet.text()));
  const css = texts.join('\n');
  const path = named('more', css, 'css');
  await Bun.write(join(out, path), css);
  const globs = pages.map((glob) => new Bun.Glob(glob));
  return { path, isFor: (page) => globs.some((glob) => glob.match(page)) };
}
