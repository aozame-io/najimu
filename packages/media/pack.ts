/** Writes this package as it goes to npm: `bun packages/media/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const media: Library = {
  dir: import.meta.dir,
  own,
};

export const packMedia = (outdir: string): Promise<void> => packLibrary(media, outdir);

if (import.meta.main) await packTo(packMedia);
