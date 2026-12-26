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
  // `internal.ts` passes on something of the last two
  scripts: ['*.{ts,tsx}', 'lib/*.{ts,tsx}', '../src/dom.ts', '../drag/edges.ts'],
  styles: ['../src/*.module.css', 'lib/*.module.css'],
  data: { 'lib/iconData': 'icons' },
  plain: { drag: '../drag/index.ts' },
  dom: ['../dom/index.ts', '../dom/*.ts', '../src/{dom,errorArt,icons,keys,toolSelect}.ts'],
  // With this one file a page without a bundler has all that the components need
  linked: [core],
};

export const packUi = (outdir: string): Promise<void> => packLibrary(ui, outdir);

if (import.meta.main) await packTo(packUi);
