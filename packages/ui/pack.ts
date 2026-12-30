/** Writes this package as it goes to npm: `bun packages/ui/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import { core } from '../core/pack';
import own from './package.json' with { type: 'json' };

export const ui: Library = {
  dir: import.meta.dir,
  own,
  source: 'jsx',
  hasInternal: true,
  // `internal.ts` passes on something of dom.ts, keys.ts and edges.ts
  scripts: [
    '*.ts',
    '*/*.{ts,tsx}',
    '../src/{colorSpaces,dom,keys,motion}.ts',
    '../src/deviceOf.ts',
    '../drag/boxes.ts',
    '../drag/edges.ts',
  ],
  styles: ['../src/*.module.css', '*/*.module.css'],
  data: { 'icons/iconData': 'icons' },
  plain: { drag: '../drag/index.ts' },
  dom: [
    '../dom/index.ts',
    '../dom/*.ts',
    '../src/{colorSpaces,deviceOf,dom,errorArt,href,icons,keys,look,motion,toolSelect}.ts',
  ],
  // With this one file a page without a bundler has all that the components need
  linked: [core],
};

export const packUi = (outdir: string): Promise<void> => packLibrary(ui, outdir);

if (import.meta.main) await packTo(packUi);
