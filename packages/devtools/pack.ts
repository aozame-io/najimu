/** Writes this package as it goes to npm: `bun packages/devtools/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const devtools: Library = {
  dir: import.meta.dir,
  own,
  plain: { draw: '../draw/index.ts', page: '../page/index.ts', picture: '../picture/index.ts' },
  // The page inside a frame takes it alone
  alone: { frame: 'frameChannel.ts' },
  texts: ['THIRD_PARTY_NOTICES.md'],
};

export const packDevtools = (outdir: string): Promise<void> => packLibrary(devtools, outdir);

if (import.meta.main) await packTo(packDevtools);
