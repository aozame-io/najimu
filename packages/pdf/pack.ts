/** Writes this package as it goes to npm: `bun packages/pdf/pack.ts <folder>`. */
import { since } from '../../scripts/library/manifest';
import { packTo } from '../../scripts/library/pack';
import { packStandalone, type Standalone } from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

const pdf: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'pdfStylesText',
  // The error an app may catch
  sources: ['engine.ts'],
  // pdf.js reads the files, and is the app's to install and to update. It is loaded with an `import()`
  external: ['pdfjs-dist', 'pdfjs-dist/*'],
  peers: { 'pdfjs-dist': since(own.devDependencies['pdfjs-dist']) },
};

if (import.meta.main) await packTo((outdir) => packStandalone(pdf, outdir));
