/** The type declarations of a package, in one file for each framework. */
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { generateDtsBundle } from 'dts-bundle-generator';

import { FRAMEWORKS, SOURCES, type Framework } from './compile';
import { onlyUsed } from './dtsImports';

const ASSETS = join(import.meta.dir, '../../types/assets.d.ts');

async function configFor(framework: Framework, entries: readonly string[], temp: string) {
  const path = join(temp, `${framework}.json`);
  await Bun.write(
    path,
    JSON.stringify({
      compilerOptions: {
        target: 'ESNext',
        lib: ['ESNext', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        exactOptionalPropertyTypes: true,
        skipLibCheck: true,
        customConditions: [framework],
        types: [],
      },
      files: [...entries, ASSETS],
    }),
  );
  return path;
}

/**
 * Writes `<framework>.d.ts` from `types.ts` of the package, and the like: `entries` has the source for
 * the end of each name. Types of the packages beside it are written out in it.
 */
export async function writeTypes(
  dir: string,
  outdir: string,
  entries: Readonly<Record<string, string>>,
  plain: Readonly<Record<string, string>> = {},
): Promise<void> {
  // Not there until something is installed for this package alone
  await mkdir(join(dir, 'node_modules'), { recursive: true });
  const temp = await mkdtemp(join(dir, 'node_modules/.types-'));
  const paths = Object.values({ ...entries, ...plain }).map((file) => join(dir, file));
  const bundled = (files: readonly string[], config: string): string[] =>
    generateDtsBundle(
      files.map((file) => ({
        filePath: join(dir, file),
        libraries: { importedLibraries: [...FRAMEWORKS], allowedTypesLibraries: [] },
        output: { noBanner: true },
      })),
      { preferredConfigPath: config },
    );
  try {
    const configs = await Promise.all(
      FRAMEWORKS.map(async (name) => [name, await configFor(name, paths, temp)] as const),
    );
    await Promise.all([
      ...configs.flatMap(([framework, config]) => {
        const texts = bundled(Object.values(entries), config);
        return Object.keys(entries).map((end, i) =>
          Bun.write(
            join(outdir, `${framework}${end}.d.ts`),
            onlyUsed(texts[i] ?? '')
              .replaceAll('#jsx/', `${SOURCES[framework]}/`)
              // The drawing of an icon
              .replaceAll(/^(?<name>\treadonly \w+: )"<.*";$/gmu, '$<name>string;'),
          ),
        );
      }),
      // Any of the configurations: nothing of a framework is in them
      ...bundled(Object.values(plain), configs[0]?.[1] ?? '').map((text, i) =>
        Bun.write(join(outdir, `${Object.keys(plain)[i] ?? ''}.d.ts`), text),
      ),
    ]);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
