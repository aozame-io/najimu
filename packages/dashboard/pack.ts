/** Writes this package as it goes to npm: `bun packages/dashboard/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const dashboard: Library = {
  dir: import.meta.dir,
  own,
};

export const packDashboard = (outdir: string): Promise<void> => packLibrary(dashboard, outdir);

if (import.meta.main) await packTo(packDashboard);
