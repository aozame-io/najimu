/** Writes this package as it goes to npm: `bun packages/core/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const core: Library = {
  dir: import.meta.dir,
  own,
  hasInternal: true,
};

export const packCore = (outdir: string): Promise<void> => packLibrary(core, outdir);

if (import.meta.main) await packTo(packCore);
