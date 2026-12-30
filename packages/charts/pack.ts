/**
 * Writes this package as it goes to npm: `bun packages/charts/pack.ts <folder>`. The scripts import their
 * CSS from `pieces/`. `styles/` has all the CSS of one chart in a file, `barChart.css` for `BarChart`, with
 * what it shares with others in it.
 */
import { layer } from '../../scripts/library/compile';
import { packTo } from '../../scripts/library/pack';
import { packStandalone, type Built, type Standalone } from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };
import { partsOf } from './parts';

async function writeParts({ css, scripts, write }: Built): Promise<unknown> {
  const { files, index } = await scripts();
  return Promise.all(
    Array.from(partsOf(files, index, [...css.keys()]), ([chart, needed]) =>
      write(`styles/${chart}.css`, layer(needed.map((name) => css.get(name) ?? '').join('\n'))),
    ),
  );
}

const charts: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'chartStylesText',
  sources: ['words.ts'],
  // The words have functions in them, which only a script for the browser may hand on
  moreClients: ['words.js'],
  styles: 'pieces',
  exports: { './styles/*': './styles/*' },
  extra: writeParts,
};

if (import.meta.main) await packTo((outdir) => packStandalone(charts, outdir));
