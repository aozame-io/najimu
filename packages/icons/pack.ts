/**
 * Writes the package that npm gets: `bun packages/icons/pack.ts <folder>`. For each framework one
 * script and its types. The icons are plain functions, so bundlers drop the ones an app leaves out.
 * `<framework>/solid` gives the solid icons under the plain names, for an app that uses only those.
 * `drawings` and `drawings/solid` have what the icons draw, as data without a framework.
 */
import { join } from 'node:path';

import { declarationsOf } from '../../scripts/library/types';
import { buildIcons, DRAWINGS, FRAMEWORKS, type Framework } from './build';
import { listIcons, picture, solidName } from './list';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;
/** The types of the package, by file, with the picture of each icon in its comment: editors show it. */
async function declarations(framework: Framework): Promise<Map<string, string>> {
  const files = await declarationsOf(framework, [join(HERE, 'src/all.ts')]);
  const icons = await listIcons();
  /** Puts the comment of each icon before its line in the file. The solid icons have none of their own. */
  const show = (file: string, kind: 'line' | 'solid'): void => {
    const text = icons.reduce(
      (dts, { name, words, d, solid }) => {
        const isSolid = kind === 'solid';
        const declared = `export declare const ${isSolid ? solidName(name) : name}:`;
        const line = isSolid ? declared : `/** ${words} */\n${declared}`;
        if (!dts.includes(line)) throw new Error(`${framework}: ${file} has no ${name}`);
        const image = btoa(picture(isSolid ? solid : d, isSolid));
        return dts.replace(
          line,
          `/** ![](data:image/svg+xml;base64,${image}) ${words} */\n${declared}`,
        );
      },
      files.get(file) ?? '',
    );
    files.set(file, text);
  };
  show('icons/src/icons.d.ts', 'line');
  show('icons/src/icons.solid.d.ts', 'solid');
  return files;
}

/** `StarSolidIcon as StarIcon` for every icon: what `<framework>/solid` gives. */
async function solidOnly(framework: Framework): Promise<{ js: string; dts: string }> {
  const icons = await listIcons();
  const names = icons.map(({ name }) => `  ${solidName(name)} as ${name},`).join('\n');
  const js = `export {\n${names}\n} from '../${framework}.js';\n`;
  return { js, dts: `export type { Icon, IconProps } from '../${framework}.js';\n${js}` };
}

export async function packIcons(outdir: string): Promise<void> {
  await buildIcons(outdir);
  await Promise.all(
    FRAMEWORKS.map(async (framework) => {
      const [files, { js, dts }] = await Promise.all([
        declarations(framework),
        solidOnly(framework),
      ]);
      await Promise.all([
        ...[...files].map(([path, text]) =>
          Bun.write(join(outdir, framework, 'types', path), text),
        ),
        Bun.write(
          join(outdir, `${framework}.d.ts`),
          `export * from './${framework}/types/icons/src/all.js';\n`,
        ),
        Bun.write(join(outdir, framework, 'solid.js'), js),
        Bun.write(join(outdir, framework, 'solid.d.ts'), dts),
      ]);
    }),
  );
  await Promise.all(
    Object.entries(DRAWINGS).map(async ([name, all]) => {
      const dts = Object.keys(all).map((key) => `export declare const ${key}: string;\n`);
      await Bun.write(join(outdir, `${name}.d.ts`), dts.join(''));
    }),
  );
  // oxlint-disable-next-line no-restricted-syntax -- 2 つだけ
  for (const file of ['README.md', 'LICENSE'])
    // oxlint-disable-next-line no-await-in-loop -- 同上
    await Bun.write(join(outdir, file), Bun.file(join(HERE, file)));
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
  const manifest = {
    name,
    version,
    description,
    keywords,
    license,
    homepage,
    bugs,
    repository,
    type: 'module',
    sideEffects: false,
    exports: Object.fromEntries(
      [...FRAMEWORKS.flatMap((f) => [f, `${f}/solid`]), ...Object.keys(DRAWINGS)].map((entry) => [
        `./${entry}`,
        { types: `./${entry}.d.ts`, default: `./${entry}.js` },
      ]),
    ),
    publishConfig: { access: 'public' },
    peerDependencies: Object.fromEntries(
      FRAMEWORKS.map((f) => [f, `>=${own.devDependencies[f].split('.')[0] ?? ''}`]),
    ),
    peerDependenciesMeta: Object.fromEntries(FRAMEWORKS.map((f) => [f, { optional: true }])),
  };
  await Bun.write(join(outdir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/icons/pack.ts <folder>');
  await packIcons(outdir);
}
