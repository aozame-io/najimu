/** Writes this package as it goes to npm: `bun packages/theme/pack.ts <folder>`. It is only CSS. */
import { join } from 'node:path';

import { packTo } from '../../scripts/library/pack';
import { themeCss } from '../../scripts/library/styles';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;
const TEXTS = ['README.md', 'LICENSE'];
/** The typeface: `fonts.css` names the files beside it. The license of the fonts goes with them. */
const FONTS = ['najimu-sans.woff2', 'najimu-mono.woff2', 'OFL.txt'];

export async function packTheme(outdir: string): Promise<void> {
  // A file of its own, so that an app with its own typeface does not carry these
  const fonts = await Bun.file(join(HERE, 'src/tokens/fonts.css')).text();
  const { name, version, description, keywords, license, homepage, bugs, repository } = own;
  const manifest = {
    name,
    version,
    description,
    keywords,
    license,
    type: 'module',
    homepage,
    bugs,
    repository,
    files: ['styles.css', 'fonts.css', 'fonts', ...TEXTS],
    sideEffects: ['*.css'],
    exports: {
      './styles.css': './styles.css',
      './fonts.css': './fonts.css',
      './fonts/*': './fonts/*',
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
  };
  await Promise.all([
    Bun.write(join(outdir, 'styles.css'), await themeCss()),
    Bun.write(
      join(outdir, 'fonts.css'),
      fonts.replace(/\/\*[\s\S]*?\*\/\n/u, '').replaceAll('url("../fonts/', 'url("./fonts/'),
    ),
    ...FONTS.map((file) =>
      Bun.write(join(outdir, 'fonts', file), Bun.file(join(HERE, 'src/fonts', file))),
    ),
    ...TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))),
    Bun.write(join(outdir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`),
  ]);
}

if (import.meta.main) await packTo(packTheme);
