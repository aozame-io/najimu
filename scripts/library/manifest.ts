/** What the package.json for npm says in every package. */
import { FRAMEWORKS, type Framework } from './compile';

/** What runs a server without a bundler, in the names of `exports` and `imports`. */
const SERVERS = ['workerd', 'worker', 'edge-light', 'deno', 'bun', 'node'];

/**
 * What is taken where (the conditions of `exports` and `imports`, the first that fits): `styled` where a
 * bundler reads the scripts, `server` where something runs them as they are. A bundler takes the
 * components that import their CSS, also for the HTML it draws on a server: Next.js mixes what a server
 * component imports with what a client component imports, and two copies would not share the provider.
 * For hono/jsx a server comes first, bundled or not, because its provider has to bring the styles.
 */
export function where(
  framework: Framework,
  styled: string,
  server: string,
): Record<string, string> {
  const bundled = { module: styled };
  return {
    ...(framework === 'react' ? { 'react-server': styled } : {}),
    ...(framework === 'hono' ? {} : bundled),
    ...Object.fromEntries(SERVERS.map((name) => [name, server])),
    browser: styled,
    ...bundled,
    default: server,
  };
}

/** What an app has to have: from the major version the components are tested with. */
export const since = (tested: string): string => `>=${tested.split('.')[0] ?? ''}`;

type Versions = Readonly<Record<string, string>>;

/**
 * What an app gets with the package, and what it has to have. The packages of Najimu are released
 * together, and each names the others in exactly its own version: with two versions of core in an app, a
 * provider would reach only some of the components. `others` are what the app installs beside the framework.
 */
export function needs(
  {
    version,
    dependencies,
    devDependencies,
  }: { version: string; dependencies: Versions; devDependencies: Versions },
  others: Versions = {},
): object {
  // Only a package that draws at once, for print, needs it. Every React app for the browser has it
  const optional = [...FRAMEWORKS, ...('react-dom' in devDependencies ? ['react-dom'] : [])];
  return {
    dependencies: Object.fromEntries(
      Object.entries(dependencies).map(([name, given]) => [
        name,
        name.startsWith('@najimu/') ? version : given,
      ]),
    ),
    peerDependencies: {
      ...others,
      ...Object.fromEntries(optional.map((name) => [name, since(devDependencies[name] ?? '')])),
    },
    peerDependenciesMeta: Object.fromEntries(optional.map((name) => [name, { optional: true }])),
  };
}
