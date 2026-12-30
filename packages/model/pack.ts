/** Writes this package as it goes to npm: `bun packages/model/pack.ts <folder>`. */
import { packTo } from '../../scripts/library/pack';
import { packStandalone, type Standalone } from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

const model: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'modelStylesText',
  // The error an app may catch
  sources: ['engine.ts'],
  // three.js reads and draws the models, and is the app's to install and to update. Its major version is
  // always 0: any release may change something, so it is wanted from the one that was tested
  external: ['three', 'three/*'],
  peers: { three: `>=${own.devDependencies.three}` },
};

if (import.meta.main) await packTo((outdir) => packStandalone(model, outdir));
