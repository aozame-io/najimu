/** The type declarations of a package, for each framework. */
import { dirname, join, normalize, resolve } from 'node:path';

import { FRAMEWORKS, SOURCES, type Framework } from './compile';
import { namedProps } from './namedProps';

const ROOT = resolve(import.meta.dir, '../../packages');
const HERE = 'types';

/** Another file, as Bun writes it in a declaration: `from './button.js'`, `import("./button.js")`. */
const BESIDE = /(?<before>(?:from |import |import\()['"])(?<file>\.[^'"]+)\.js(?=['"])/gu;
const pathOf = (path: string, file: string): string =>
  normalize(join(dirname(path), `${file}.d.ts`));

/** What a declaration takes from the files beside it. */
const besides = (path: string, dts: string): string[] =>
  [...dts.matchAll(BESIDE)].map((match) => pathOf(path, match.groups?.['file'] ?? ''));

/** The packages that the scripts import too (`siblings` in compile.ts), by the file that gives their types. */
const SIBLINGS: Readonly<Record<string, readonly [name: string, end: string]>> = {
  'core/src/index.d.ts': ['core', ''],
  'core/src/internal.d.ts': ['core', '/internal'],
  'files/src/index.d.ts': ['files', ''],
  'ui/src/jsx/index.d.ts': ['ui', ''],
  'ui/src/jsx/internal.d.ts': ['ui', '/internal'],
};

/** A declaration that takes the types of another package from there, as its script does. */
const fromSiblings = (framework: Framework, path: string, dts: string): string =>
  dts.replaceAll(BESIDE, (written: string, before: string, file: string) => {
    const [name, end] = SIBLINGS[pathOf(path, file)] ?? [];
    return name === undefined || path.startsWith(`${name}/`)
      ? written
      : `${before}@najimu/${name}/${framework}${end ?? ''}`;
  });

/** The files that the entries lead to. Bun writes one for every source, also where only a script needs it. */
function reached(all: ReadonlyMap<string, string>, entries: readonly string[]): Set<string> {
  const found = new Set<string>();
  const visit = (path: string): void => {
    if (found.has(path)) return;
    const dts = all.get(path);
    if (dts === undefined) throw new Error(`no declarations for ${path}`);
    found.add(path);
    besides(path, dts).forEach(visit);
  };
  entries.forEach(visit);
  return found;
}

/** Where a source is in the folder of the declarations: `ui/jsx/button.d.ts`. */
const placeOf = (source: string): string =>
  source.slice(ROOT.length + 1).replace(/\.tsx?$/u, '.d.ts');

/** The declarations of the sources and of what they import, by their place. */
export async function declarationsOf(
  framework: Framework,
  sources: readonly string[],
): Promise<Map<string, string>> {
  const { outputs } = await Bun.build({
    entrypoints: [...sources],
    root: ROOT,
    tsconfig: join(ROOT, '../tsconfig.json'),
    conditions: [framework],
    packages: 'external',
    dts: true,
  });
  const all = new Map(
    await Promise.all(
      outputs
        .filter(({ kind }) => kind === 'declaration')
        .map(async (file) => {
          const path = normalize(file.path);
          return [path, fromSiblings(framework, path, await file.text())] as const;
        }),
    ),
  );
  const used = reached(all, sources.map(placeOf));
  return new Map(
    [...all]
      .filter(([path]) => used.has(path))
      .map(([path, dts]) => [
        path,
        // Preact and hono/jsx type some elements with an `or`, which an interface cannot be made from
        (framework === 'react' ? namedProps(dts) : dts)
          .replaceAll('#jsx/', `${SOURCES[framework]}/`)
          .replaceAll('/jsx-dev-runtime', '/jsx-runtime')
          // The drawing of an icon
          .replaceAll(/^(?<name>\s+readonly \w+: )"<.*";$/gmu, '$<name>string;'),
      ]),
  );
}

/**
 * Writes `<framework>.d.ts` from `types.ts` of the package, and the like: `entries` has the source for
 * the end of each name. Each passes on what is in `<framework>/types`, where every source has its own
 * file.
 */
export async function writeTypes(
  dir: string,
  outdir: string,
  entries: Readonly<Record<string, string>>,
  plain: Readonly<Record<string, string>> = {},
): Promise<void> {
  const [shared] = FRAMEWORKS;
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      // Any of the frameworks: nothing of one is in the plain ones
      const names = [
        ...Object.entries(entries).map(([end, file]) => [`${framework}${end}`, file] as const),
        ...(framework === shared ? Object.entries(plain) : []),
      ].map(([name, file]) => [name, join(dir, file)] as const);
      const files = await declarationsOf(
        framework,
        names.map(([, source]) => source),
      );
      const folder = join(framework, HERE);
      await Promise.all([
        ...[...files].map(([path, dts]) => Bun.write(join(outdir, folder, path), dts)),
        ...names.map(([name, source]) =>
          Bun.write(
            join(outdir, `${name}.d.ts`),
            `export * from './${folder}/${placeOf(source).replace(/\.d\.ts$/u, '.js')}';\n`,
          ),
        ),
      ]);
    }),
  );
}
