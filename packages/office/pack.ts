/** Writes this package as it goes to npm: `bun packages/office/pack.ts <folder>`. */
import { packTo } from '../../scripts/library/pack';
import { packStandalone, type Standalone } from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

const office: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'officeStylesText',
  // The error an app may catch
  sources: ['shared/errors.ts'],
};

if (import.meta.main) await packTo((outdir) => packStandalone(office, outdir));
