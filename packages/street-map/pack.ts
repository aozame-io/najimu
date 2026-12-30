/** Writes this package as it goes to npm: `bun packages/street-map/pack.ts <folder>`. */
import { since } from '../../scripts/library/manifest';
import { packTo } from '../../scripts/library/pack';
import { packStandalone, type Standalone } from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

const streetMap: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'mapStylesText',
  // The error an app may catch
  sources: ['engine.ts'],
  // MapLibre draws the map, and is the app's to install and to update. It is loaded with an `import()`
  external: ['maplibre-gl'],
  peers: { 'maplibre-gl': since(own.devDependencies['maplibre-gl']) },
};

if (import.meta.main) await packTo((outdir) => packStandalone(streetMap, outdir));
