import { join } from 'node:path';

import type { Framework } from '../../../scripts/library/compile';

/** The page fixture with the packages installed in `modules`, as a script. The page links their CSS itself. */
export async function bundlePage(
  framework: Framework,
  modules: string,
  /** The fixture with `createPage`. */
  page = 'page',
): Promise<string> {
  const { outputs } = await Bun.build({
    entrypoints: [join(import.meta.dir, `fixtures/${framework}.ts`)],
    define: { 'process.env.NODE_ENV': '"production"' },
    conditions: [framework],
    plugins: [
      {
        name: 'installed-packages',
        setup(build) {
          // Where the fixtures import the source, the page has the package: what a bundler takes of it
          const installed = (name: string): string =>
            join(modules, '@najimu', name, framework, 'index.js');
          build.onResolve(
            { filter: /\/jsx\/index$|^@najimu\/ui\/preact$|\/\w+\/src\/index$/u },
            ({ path }) => ({
              path: installed(/\/(?<name>\w+)\/src\/index$/u.exec(path)?.groups?.['name'] ?? 'ui'),
            }),
          );
          build.onResolve({ filter: /^\.\/page$/u }, () => ({
            path: join(import.meta.dir, `fixtures/${page}.tsx`),
          }));
          // The packages are in a temp folder, without the frameworks
          build.onResolve({ filter: /^(?:preact|react|react-dom|hono)(?:\/|$)/u }, ({ path }) => ({
            path: Bun.resolveSync(path, import.meta.dir),
          }));
          build.onLoad({ filter: /\.css$/u }, () => ({ contents: '', loader: 'js' }));
        },
      },
    ],
  });
  const [js] = outputs;
  if (js === undefined) throw new Error('nothing was built');
  return js.text();
}
