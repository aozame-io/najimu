/** The scripts of the package, without the types: pack.ts and the examples of the guide need them. */
import { join } from 'node:path';

import { markPure } from '../../scripts/library/pure';
// oxlint-disable import/no-namespace -- 全部の絵を書き出すため
import * as lines from './src/drawings';
import * as solids from './src/drawings.solid';
// oxlint-enable import/no-namespace

export const FRAMEWORKS = ['preact', 'react', 'hono'] as const;
export type Framework = (typeof FRAMEWORKS)[number];

async function script(framework: Framework): Promise<string> {
  const { outputs } = await Bun.build({
    entrypoints: [join(import.meta.dir, 'src/all.ts')],
    conditions: [framework],
    external: FRAMEWORKS.flatMap((name) => [name, `${name}/*`]),
  });
  const [js] = outputs;
  if (js === undefined) throw new Error(`nothing was built for ${framework}`);
  return markPure(await js.text());
}

/** The lines of the icons and their solid drawings, by name: data for any framework or none. */
export const DRAWINGS = { drawings: lines, 'drawings/solid': solids } as const;

export async function buildIcons(outdir: string): Promise<void> {
  await Promise.all([
    ...Object.entries(DRAWINGS).map(async ([name, all]) => {
      const js = Object.entries(all).map(([key, d]) => `export const ${key} = '${d}';\n`);
      await Bun.write(join(outdir, `${name}.js`), js.join(''));
    }),
    ...FRAMEWORKS.map(async (framework) =>
      Bun.write(join(outdir, `${framework}.js`), await script(framework)),
    ),
  ]);
}
