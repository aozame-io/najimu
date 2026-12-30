/** Writes this package as it goes to npm: `bun packages/ui/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import { core } from '../core/pack';
import own from './package.json' with { type: 'json' };

export const ui: Library = {
  dir: import.meta.dir,
  own,
  source: 'src/jsx',
  hasInternal: true,
  // `internal.ts` passes on something of dom.ts, keys.ts and edges.ts
  scripts: [
    '*.ts',
    '*/*.{ts,tsx}',
    '../shared/{colorSpaces,dom,keys,motion}.ts',
    '../shared/deviceOf.ts',
    '../drag/boxes.ts',
    '../drag/edges.ts',
  ],
  styles: ['../shared/*.module.css', '*/*.module.css'],
  data: { 'icons/iconData': 'icons' },
  plain: { drag: '../drag/index.ts', testing: '../testing/index.ts' },
  dom: [
    '../dom/index.ts',
    '../dom/*.ts',
    '../shared/{colorSpaces,deviceOf,dom,errorArt,href,icons,keys,look,motion,toolSelect}.ts',
  ],
  // With this one file a page without a bundler has all that the components need
  linked: [core],
  more: {
    files: ['docs'],
    // Only when it is packed: the packages beside it read this file too, for what `ui` has
    write: async (outdir) => {
      const { writeGuide } = await import('../../scripts/library/guide');
      await writeGuide(outdir, own.version);
    },
  },
};

export const packUi = (outdir: string): Promise<void> => packLibrary(ui, outdir);

if (import.meta.main) await packTo(packUi);
