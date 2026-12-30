/**
 * Writes a package as it goes to npm. The scripts and the stylesheets are those of build.ts, with type
 * declarations for each framework.
 */
import { join } from 'node:path';

import {
  buildLibrary,
  DOM,
  GIVEN_STYLES,
  NAMED,
  NO_STYLE,
  SINGLE,
  styleName,
  TOKEN_NAME,
  WHOLE,
} from './build';
import { FRAMEWORKS, TOKENS, type Framework } from './compile';
import { shortName, type Library } from './library';
import { needs, where } from './manifest';
import { OLDEST } from './oldest';
import { writeTypes } from './types';

/** Which script runs where. Only Preact has all components in one file for a server too (build.ts). */
const entry = (framework: Framework, name: 'index' | 'internal'): Record<string, string> => {
  const styled = `./${framework}/${name}.js`;
  const isSingle = SINGLE.some((each) => each === framework);
  return {
    types: `./${framework}${name === 'internal' ? '.internal' : ''}.d.ts`,
    ...where(
      framework,
      styled,
      isSingle ? `./${framework}.${name === 'index' ? 'server.js' : WHOLE}` : styled,
    ),
  };
};

/**
 * What the scripts of a framework import under a name (`imports` of the package.json beside them): their
 * CSS where a bundler reads them, and a script where nothing can import CSS. The order is that of
 * `exports`, so that the two never disagree. The CSS is outside their folder, where `imports` reaches
 * only through the package's own name.
 */
const imports = (
  { own: { name } }: Library,
  framework: Framework,
): Record<string, Record<string, string>> => {
  const server = framework === 'hono' ? `${name}/${GIVEN_STYLES}` : `./${NO_STYLE}`;
  return {
    [TOKEN_NAME]: where(framework, TOKENS, server),
    [styleName('*')]: where(framework, `${name}/styles/*`, server),
  };
};

export async function packLibrary(library: Library, outdir: string): Promise<void> {
  const { dir, own, source = 'src', hasInternal = false, dom } = library;
  const folders = Object.values(library.data ?? {});
  const plain = { ...library.plain, ...library.alone };
  const isCore = shortName(library) === 'core';
  const texts = ['README.md', 'LICENSE', ...(library.texts ?? [])];
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
  const manifest = {
    name,
    version,
    description,
    keywords,
    license,
    type: 'module',
    homepage,
    bugs,
    repository,
    files: [
      ...FRAMEWORKS.flatMap((f) => [f, `${f}.d.ts`]),
      ...SINGLE.map((f) => `${f}.server.js`),
      ...(hasInternal
        ? [...FRAMEWORKS.map((f) => `${f}.internal.d.ts`), ...SINGLE.map((f) => `${f}.${WHOLE}`)]
        : []),
      ...(dom === undefined ? [] : [DOM, `${DOM}.d.ts`, `${DOM}.server.js`]),
      ...Object.keys(plain).flatMap((each) => [`${each}.js`, `${each}.d.ts`]),
      ...(isCore ? [OLDEST] : []),
      'styles',
      'styles.css',
      ...folders,
      ...texts,
      ...(library.more?.files ?? []),
    ],
    sideEffects: ['*.css', `./${GIVEN_STYLES}`, ...(isCore ? [`./${OLDEST}/*.js`] : [])],
    exports: {
      ...Object.fromEntries(FRAMEWORKS.map((f) => [`./${f}`, entry(f, 'index')])),
      // For the other packages, which are of the same version
      ...(hasInternal
        ? Object.fromEntries(FRAMEWORKS.map((f) => [`./${f}/internal`, entry(f, 'internal')]))
        : {}),
      ...Object.fromEntries(
        Object.keys(plain).map((each) => [
          `./${each}`,
          { types: `./${each}.d.ts`, default: `./${each}.js` },
        ]),
      ),
      ...(dom === undefined
        ? {}
        : {
            [`./${DOM}`]: {
              types: `./${DOM}.d.ts`,
              ...where('preact', `./${DOM}/index.js`, `./${DOM}.server.js`),
            },
          }),
      // For the scripts themselves (`imports` above); an app imports components, which bring theirs
      './styles/*': './styles/*',
      ...(isCore ? { [`./${OLDEST}/*`]: `./${OLDEST}/*` } : {}),
      './styles.css': './styles.css',
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
    ...needs(own),
  };
  const write = (file: string, value: object): Promise<number> =>
    Bun.write(join(outdir, file), `${JSON.stringify(value, null, 2)}\n`);
  await buildLibrary(library, outdir);
  await Promise.all([
    writeTypes(
      dir,
      outdir,
      { '': 'types.ts', ...(hasInternal ? { '.internal': join(source, 'internal.ts') } : {}) },
      Object.fromEntries(
        [...Object.entries(plain), ...(dom === undefined ? [] : [[DOM, dom[0]] as const])].map(
          ([each, file]) => [each, join(source, file)],
        ),
      ),
    ),
    library.more?.write(outdir),
    ...texts.map((file) => Bun.write(join(outdir, file), Bun.file(join(dir, file)))),
    write('package.json', manifest),
    // Bun 1.5 keeps every stylesheet of the package when `sideEffects` is a list. Each folder says it
    // for its own files instead, which all bundlers read.
    ...FRAMEWORKS.map((f) =>
      write(`${f}/package.json`, {
        type: 'module',
        sideEffects: false,
        ...(NAMED.some((each) => each === f) ? { imports: imports(library, f) } : {}),
      }),
    ),
    ...(dom === undefined
      ? []
      : [write(`${DOM}/package.json`, { type: 'module', sideEffects: false })]),
    write('styles/package.json', { type: 'module', sideEffects: true }),
    ...(isCore ? [write(`${OLDEST}/package.json`, { type: 'module', sideEffects: true })] : []),
    ...folders.map((f) => write(`${f}/package.json`, { type: 'module', sideEffects: false })),
  ]);
}

/** For `bun packages/<name>/pack.ts <folder>`. */
export async function packTo(pack: (outdir: string) => Promise<void>): Promise<void> {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/<name>/pack.ts <folder>');
  await pack(outdir);
}
