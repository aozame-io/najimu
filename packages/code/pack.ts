/**
 * Writes this package as it goes to npm: `bun packages/code/pack.ts <folder>`. `highlight/` has highlight.js,
 * once for the three folders and the three files: `core.js`, and a script for each language, which the viewer
 * fetches with an `import()` when a text in it shows. What draws comments (`notedCode.js`, `notedDiff.js`) is
 * fetched like a language, by an app that has some.
 */
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { BunPlugin } from 'bun';

import { outputs } from '../../scripts/library/compile';
import { packTo } from '../../scripts/library/pack';
import {
  packStandalone,
  type Built,
  type Standalone,
  type Styles,
} from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };
import { LANGUAGES } from './src/languages';

const NOTICES = 'THIRD_PARTY_NOTICES.md';

async function licenseOf(name: string): Promise<string> {
  const manifest = fileURLToPath(import.meta.resolve(`${name}/package.json`));
  const text = await Bun.file(join(dirname(manifest), 'LICENSE')).text();
  return text.trim();
}

/** What is inside goes with its license: the one of the version that was bundled. */
async function notices(): Promise<string> {
  const [highlight, diff] = await Promise.all(['highlight.js', 'diff'].map(licenseOf));
  return `# Third-party notices

The scripts in \`highlight/\` are parts of [highlight.js](https://github.com/highlightjs/highlight.js)
${own.devDependencies['highlight.js']}, which reads the languages. Its license:

\`\`\`\`text
${highlight}
\`\`\`\`

The scripts of the diff viewer hold parts of [jsdiff](https://github.com/kpdecker/jsdiff)
${own.devDependencies.diff}, which compares the texts and reads patches. Its license:

\`\`\`\`text
${diff}
\`\`\`\`
`;
}

const fetchedLater = (styles: Styles): BunPlugin => ({
  name: 'fetched-later',
  setup(build) {
    build.onResolve({ filter: /^highlight\.js\//u }, ({ path }) => ({
      path: `${styles === 'import' ? '..' : '.'}/highlight/${basename(path)}.js`,
      external: true,
    }));
    // What draws comments is a file of its own, which stays an `import()`: Bun would add addresses to load
    // before it, and these are wrong once the app's bundler has moved the files
    build.onResolve({ filter: /^\.\/noted(?:Code|Diff)$/u }, ({ path, kind }) =>
      styles === 'import' && kind === 'dynamic-import'
        ? { path: `${path}.js`, external: true }
        : undefined,
    );
  },
});

async function writeHighlight({ write }: Built): Promise<unknown> {
  const highlight = await outputs({
    entrypoints: ['core', ...Object.keys(LANGUAGES).map((name) => `languages/${name}`)].map(
      (name) => fileURLToPath(import.meta.resolve(`highlight.js/lib/${name}`)),
    ),
    minify: true,
    naming: '[name].[ext]',
  });
  return Promise.all([
    write(NOTICES, await notices()),
    ...Array.from(highlight, ([name, js]) => write(`highlight/${name}`, js)),
  ]);
}

const code: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'codeStylesText',
  sources: ['languageOf.ts'],
  plugin: fetchedLater,
  files: ['highlight'],
  notices: [NOTICES],
  extra: writeHighlight,
};

if (import.meta.main) await packTo((outdir) => packStandalone(code, outdir));
