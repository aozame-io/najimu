/** Writes this package as it goes to npm: `bun packages/files/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const files: Library = {
  dir: import.meta.dir,
  own,
};

export const packFiles = (outdir: string): Promise<void> => packLibrary(files, outdir);

if (import.meta.main) await packTo(packFiles);
