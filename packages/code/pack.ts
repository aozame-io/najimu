/**
 * Writes the viewer as the package for npm: `bun packages/code/pack.ts <folder>`. The scripts and
 * the stylesheet are those of build.ts, with type declarations for each framework. The shape is that
 * of `@najimu/ui` (../../scripts/library/manifest.ts says why each condition of `exports` is where it is).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FRAMEWORKS, type Framework } from '../../scripts/library/compile';
import { needs, where } from '../../scripts/library/manifest';
import { writeTypes } from '../../scripts/library/types';
import { buildCode } from './build';
import own from './package.json' with { type: 'json' };

const HERE = import.meta.dir;

/** Which script runs where: as in `@najimu/ui`, so that both read the same provider. */
const entry = (framework: Framework): Record<string, string> => {
  const styled = `./${framework}/index.js`;
  const server = `./${framework}.server.js`;
  return {
    types: `./${framework}.d.ts`,
    ...where(framework, styled, server),
  };
};

const TEXTS = ['README.md', 'LICENSE'];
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

export async function packCode(outdir: string): Promise<void> {
  await buildCode(outdir);
  await writeTypes(HERE, outdir, { '': 'types.ts' });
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
    files: [
      ...FRAMEWORKS.flatMap((f) => [f, `${f}.server.js`, `${f}.d.ts`]),
      'highlight',
      'styles',
      'styles.css',
      ...TEXTS,
      NOTICES,
    ],
    sideEffects: ['*.css'],
    exports: {
      ...Object.fromEntries(FRAMEWORKS.map((f) => [`./${f}`, entry(f)])),
      './styles.css': './styles.css',
      './package.json': './package.json',
    },
    publishConfig: { access: 'public' },
    ...needs(own),
  };
  await Promise.all([
    ...TEXTS.map((file) => Bun.write(join(outdir, file), Bun.file(join(HERE, file)))),
    Bun.write(join(outdir, NOTICES), await notices()),
  ]);
  const write = (file: string, value: object): Promise<number> =>
    Bun.write(join(outdir, file), `${JSON.stringify(value, null, 2)}\n`);
  await Promise.all([
    write('package.json', manifest),
    // As in @najimu/ui: Bun 1.5 keeps every stylesheet when `sideEffects` is a list, so each folder says it
    ...FRAMEWORKS.map((f) => write(`${f}/package.json`, { type: 'module', sideEffects: false })),
    write('styles/package.json', { sideEffects: true }),
  ]);
}

if (import.meta.main) {
  const outdir = process.argv[2];
  if (outdir === undefined) throw new Error('usage: bun packages/code/pack.ts <folder>');
  await packCode(outdir);
}
