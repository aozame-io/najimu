/** Writes this package as it goes to npm: `bun packages/barcode/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const barcode: Library = {
  dir: import.meta.dir,
  own,
};

export const packBarcode = (outdir: string): Promise<void> => packLibrary(barcode, outdir);

if (import.meta.main) await packTo(packBarcode);
