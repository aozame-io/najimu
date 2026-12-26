/** Writes this package as it goes to npm: `bun packages/organization/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const organization: Library = {
  dir: import.meta.dir,
  own,
};

export const packOrganization = (outdir: string): Promise<void> =>
  packLibrary(organization, outdir);

if (import.meta.main) await packTo(packOrganization);
