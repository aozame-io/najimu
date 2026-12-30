/**
 * What stops an app whose framework is older than the components need. npm refuses to install such a pair,
 * but Bun installs it without a word (`peerDependencies` of a framework are optional: an app has only one),
 * and then only some components break. So each script that uses the framework imports one of these from
 * `@najimu/core`, as it imports its CSS: a bundler then keeps it whichever components the app takes.
 */
import own from '../../packages/core/package.json' with { type: 'json' };
import type { Framework } from './compile';

/** The folder in `@najimu/core`. */
export const OLDEST = 'oldest';

type Check = { major: number; file: string; js: string };
const CHECKS: Readonly<Record<Framework, Check>> = {
  // The builds between two versions are `0.0.0-experimental-…`: those pass
  react: {
    major: 19,
    file: 'react.js',
    js: `import { version } from 'react';
if ((parseInt(version) || 19) < 19) throw Error('Najimu needs React 19 or later. This app has ' + version);
`,
  },
  // Preact does not say its version. Since 11 a component gets its `ref` as a prop, which the components rely on
  preact: {
    major: 11,
    file: 'preact.js',
    js: `import { createElement as preactElement } from 'preact';
if (!('ref' in preactElement(() => null, { ref: () => {} }).props)) throw Error('Najimu needs Preact 11 or later');
`,
  },
  // Neither does Hono. `hono/handler` is new in 5, so that a build stops too, and its error names this file
  hono: { major: 5, file: 'hono-5-or-later.js', js: `import 'hono/handler';\n` },
};

/** The check as text, for a script that has to have it in itself. */
export function checkOf(framework: Framework): string {
  const { major, js } = CHECKS[framework];
  const tested = own.devDependencies[framework];
  if (!tested.startsWith(`${String(major)}.`))
    throw new Error(
      `${framework} is ${tested} here: say in oldest.ts what tells it from older ones`,
    );
  return js;
}

export const oldestFiles = (): [name: string, js: string][] =>
  Object.entries(CHECKS).map(([framework, { file }]) => [
    `${OLDEST}/${file}`,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the keys of the object above
    checkOf(framework as Framework),
  ]);

/** The script with the import of the check, when it uses a framework. */
export function withCheck(js: string): string {
  const [, used] =
    /(?<![\w$.])(?:import|export)\b[^"';]*?\bfrom ?"(?<name>react|preact|hono\/jsx)(?:\/[^"]*)?"/u.exec(
      js,
    ) ?? [];
  if (used === undefined) return js;
  const framework: Framework = used === 'react' || used === 'preact' ? used : 'hono';
  return `import"@najimu/core/${OLDEST}/${CHECKS[framework].file}";${js}`;
}
