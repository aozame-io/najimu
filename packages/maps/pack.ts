/**
 * Writes this package as it goes to npm: `bun packages/maps/pack.ts <folder>`. `light.js`, `detailed.js`,
 * `japan.js`, `france.js`… are the outlines of the world, and of the parts of one country. They are the same
 * for every framework, so there is one copy of each: the scripts import `light.js`, and an app imports the
 * others when it wants them.
 */
import { join } from 'node:path';

import type { BunPlugin } from 'bun';

import { COUNTRIES } from '../../scripts/data/maps/countryList';
import { outputs } from '../../scripts/library/compile';
import { packTo } from '../../scripts/library/pack';
import {
  packStandalone,
  type Built,
  type Standalone,
  type Styles,
} from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

/** The outlines by the name an app imports them by: the maps in each, the first with the name of its file. */
const MAPS: Readonly<Record<string, readonly [string, ...string[]]>> = {
  light: ['light'],
  detailed: ['detailed'],
  japan: ['japan', 'japanWithNorthernTerritories'],
  ...Object.fromEntries(
    COUNTRIES.map(({ file, name, extra }) => [
      file,
      extra === undefined ? [name] : [name, extra.name],
    ]),
  ),
};
const DATA = Object.keys(MAPS);

/** The type of the outlines, written out: the same shape as `MapData`, without a framework's file. */
const dataTypes = (name: string): string => `export declare const ${name}: {
  source: string;
  precision: number;
  projection?: 'equal-earth' | 'equirectangular' | 'mercator' | 'conic';
  frame?: { west: number; south: number; east: number; north: number };
  insets?: readonly {
    from: { west: number; south: number; east: number; north: number };
    to: readonly [lon: number, lat: number];
    scale?: number;
  }[];
  heading?: Readonly<Record<string, string>>;
  shapes: readonly {
    id: string;
    rings: string;
    name?: string;
    names?: Readonly<Record<string, string>>;
    region?: string;
  }[];
};
`;

/** The outlines are beside the single file for a server, and one folder up from the other scripts. */
const outlines = (styles: Styles): BunPlugin => ({
  name: 'outlines',
  setup(build) {
    build.onResolve({ filter: /\/data\/light$/u }, () => ({
      path: `${styles === 'import' ? '..' : '.'}/light.js`,
      external: true,
    }));
  },
});

const writeOutlines = ({ write }: Built): Promise<unknown> =>
  Promise.all(
    Object.entries(MAPS).map(async ([name, maps]) => {
      const [source] = maps;
      const files = await outputs({
        entrypoints: [join(import.meta.dir, 'src/data', `${source}.ts`)],
        naming: '[name].[ext]',
      });
      await write(`${name}.js`, files.get(`${source}.js`) ?? '');
      await write(`${name}.d.ts`, maps.map(dataTypes).join(''));
    }),
  );

const maps: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'mapStylesText',
  // What the index gives that is no component has a file of its own too
  sources: ['geo/codec.ts', 'geo/geoJson.ts', 'geo/northernTerritories.ts'],
  plugin: outlines,
  files: DATA.flatMap((data) => [`${data}.js`, `${data}.d.ts`]),
  exports: Object.fromEntries(
    DATA.map((data) => [`./${data}`, { types: `./${data}.d.ts`, default: `./${data}.js` }]),
  ),
  extra: writeOutlines,
};

if (import.meta.main) await packTo((outdir) => packStandalone(maps, outdir));
