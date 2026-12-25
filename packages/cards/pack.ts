/** Writes this package as it goes to npm: `bun packages/cards/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const cards: Library = {
  dir: import.meta.dir,
  own,
};

export const packCards = (outdir: string): Promise<void> => packLibrary(cards, outdir);

if (import.meta.main) await packTo(packCards);
