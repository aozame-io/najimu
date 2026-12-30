import { join } from 'node:path';

import type { BunPlugin } from 'bun';

const PACKAGES = join(import.meta.dir, '../../packages');

/** The frameworks the stories can be drawn with besides Preact, and where the JSX runtime of each is. */
const JSX = { react: 'react', hono: 'hono/jsx' } as const;
type Other = keyof typeof JSX;

/** What an entry of `exports` names for a file or for a pattern with `*`, for a bundler that builds a page. */
type Target = string | Record<string, string>;

/** The name under which npm has what the stories import from the source. */
function publishedName(path: string, framework: Other): string {
  return path
    .replace(/^@najimu\/icons(?=$|\/solid$)/u, `@najimu/icons/${framework}`)
    .replace(/^(?<name>@najimu\/[\w-]+)\/preact(?=$|\/)/u, `$<name>/${framework}`)
    .replace('@najimu/theme/tokens.css', '@najimu/theme/styles.css');
}

/** The file of an installed package, as a bundler finds it. Undefined for what is only in this repository. */
async function installedFile(modules: string, path: string): Promise<string | undefined> {
  const [scope = '', name = '', ...rest] = path.split('/');
  const root = join(modules, scope, name);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- packed by pack.ts
  const { exports } = (await Bun.file(join(root, 'package.json')).json()) as {
    exports: Record<string, Target>;
  };
  const key = `./${rest.join('/')}`;
  const found = Object.entries(exports).find(
    ([one]) => one === key || (one.endsWith('/*') && key.startsWith(one.slice(0, -1))),
  );
  if (found === undefined) return undefined;
  const [pattern, target] = found;
  const file = typeof target === 'string' ? target : (target['browser'] ?? target['default']);
  return file === undefined
    ? undefined
    : join(
        root,
        file.replaceAll('*', () => key.slice(pattern.length - 1)),
      );
}

/**
 * Gives the components and the stories another framework than Preact, as an app does with its condition.
 * With the folder of `NAJIMU_PACKED` (./packed.ts), the components are the ones that go to npm.
 */
export function drawnWith(framework: Other): BunPlugin {
  const modules = process.env['NAJIMU_PACKED'];
  return {
    name: `najimu-${framework}`,
    setup(build) {
      build.onResolve({ filter: /^#jsx(?:$|\/)/u }, async ({ path }) => ({
        path:
          path === '#jsx'
            ? join(PACKAGES, `core/src/runtime.${framework}.ts`)
            : await Bun.resolve(path.replace('#jsx', JSX[framework]), import.meta.dir),
      }));
      build.onResolve({ filter: /^#icon-runtime$/u }, () => ({
        path: join(PACKAGES, `icons/src/runtime.${framework}.ts`),
      }));
      build.onResolve({ filter: /^#editing$/u }, () => ({
        path: join(PACKAGES, `markdown/src/editing.${framework}.ts`),
      }));
      if (modules === undefined) return;
      build.onResolve({ filter: /^@najimu\//u }, async ({ path }) => {
        const file = await installedFile(modules, publishedName(path, framework));
        return file === undefined ? undefined : { path: file };
      });
    },
  };
}
