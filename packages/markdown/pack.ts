/**
 * Writes this package as it goes to npm: `bun packages/markdown/pack.ts <folder>`. It has two ways in: all parts
 * but the rich text editor, and that one (`/rich`). `marked.js` and `prosemirror.js` are one copy for the three
 * folders; a file for a server carries its own.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { BunPlugin } from 'bun';
import reader from 'marked/package.json' with { type: 'json' };

import { outputs } from '../../scripts/library/compile';
import { packTo } from '../../scripts/library/pack';
import {
  packStandalone,
  type Built,
  type Standalone,
  type Styles,
} from '../../scripts/library/standalone';
import own from './package.json' with { type: 'json' };

const NOTICES = 'THIRD_PARTY_NOTICES.md';

/** What src/pm.ts brings into `prosemirror.js`, with what those packages need themselves. */
const ENGINE = [
  'prosemirror-commands',
  'prosemirror-history',
  'prosemirror-inputrules',
  'prosemirror-keymap',
  'prosemirror-model',
  'prosemirror-schema-list',
  'prosemirror-state',
  'prosemirror-transform',
  'prosemirror-view',
  'orderedmap',
  'rope-sequence',
  'w3c-keyname',
];

/** The packages this one asks for, which ask for the others of the engine. */
const ASKING = [
  'prosemirror-state',
  'prosemirror-model',
  'prosemirror-history',
  'prosemirror-keymap',
];

/** The folder of an installed package, also of one that only ProseMirror asks for. */
function folderOf(name: string): string {
  // oxlint-disable-next-line no-restricted-syntax -- looks from the next place only when one throws
  for (const from of [import.meta.url, ...ASKING.map((asking) => import.meta.resolve(asking))]) {
    try {
      return dirname(fileURLToPath(import.meta.resolve(`${name}/package.json`, from)));
    } catch {
      // Not from here: the next one may ask for it
    }
  }
  throw new Error(`${name} is not installed`);
}

/** What is inside the scripts goes with its license: the one of the version that was bundled. */
async function notices(): Promise<string> {
  const license = await Bun.file(
    join(dirname(fileURLToPath(import.meta.resolve('marked/package.json'))), 'LICENSE'),
  ).text();
  const engine = await Promise.all(
    ENGINE.map(async (name) => {
      const folder = folderOf(name);
      const manifest: unknown = await Bun.file(join(folder, 'package.json')).json();
      const version =
        typeof manifest === 'object' && manifest !== null && 'version' in manifest
          ? String(manifest.version)
          : '';
      const text = await Bun.file(join(folder, 'LICENSE')).text();
      return { name, version, license: text.trim() };
    }),
  );
  // Most of them have the same text: each text once, with the packages it is for
  const texts = Map.groupBy(engine, (each) => each.license);
  return [
    '# Third-party notices',
    '',
    '`marked.js` and the three `*.server.js` contain [marked](https://github.com/markedjs/marked)',
    `${reader.version}, which reads the Markdown. Its license:`,
    '',
    '````text',
    license.trim(),
    '````',
    '',
    '`prosemirror.js` and the three `*.rich.server.js` contain parts of [ProseMirror](https://prosemirror.net)',
    'and of what it is built on, which the rich text editor edits with.',
    ...[...texts].flatMap(([text, packages]) => [
      '',
      `${packages.map((each) => `${each.name} ${each.version}`).join(', ')}:`,
      '',
      '````text',
      text,
      '````',
    ]),
    '',
  ].join('\n');
}

const oneCopy = (styles: Styles): BunPlugin => ({
  name: 'one-copy',
  setup(build) {
    if (styles !== 'import') return;
    build.onResolve({ filter: /^marked$/u }, () => ({ path: '../marked.js', external: true }));
    build.onResolve({ filter: /^\.\/pm$/u }, () => ({ path: '../prosemirror.js', external: true }));
  },
});

async function writeEngines({ write }: Built): Promise<unknown> {
  const [marked, prosemirror] = await Promise.all([
    outputs({
      entrypoints: [fileURLToPath(import.meta.resolve('marked'))],
      minify: true,
      naming: 'marked.[ext]',
    }),
    outputs({
      entrypoints: [join(import.meta.dir, 'src/pm.ts')],
      minify: true,
      naming: 'prosemirror.[ext]',
    }),
  ]);
  return Promise.all([
    write(NOTICES, await notices()),
    // Only `Lexer` is used; marked is one file, so all of it comes
    write('marked.js', marked.get('marked.js') ?? ''),
    // Only what src/pm.ts names
    write('prosemirror.js', prosemirror.get('prosemirror.js') ?? ''),
  ]);
}

const markdown: Standalone = {
  dir: import.meta.dir,
  own,
  stylesText: 'markdownStylesText',
  entries: { rich: { types: 'typesRich.ts' } },
  // The editors keep what is typed and listen to keys. `Markdown` alone stays a part a server can draw
  clients: ['markdownEditor.js', 'richTextEditor.js'],
  plugin: oneCopy,
  files: ['marked.js', 'prosemirror.js'],
  notices: [NOTICES],
  extra: writeEngines,
};

if (import.meta.main) await packTo((outdir) => packStandalone(markdown, outdir));
