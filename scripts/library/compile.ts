/** What the builds of all packages share: the frameworks, the class names, and what stays an import. */
import { basename, dirname } from 'node:path';

import type { BunPlugin } from 'bun';

import { withCheck } from './oldest';
import { markPure } from './pure';

/** The condition of `#jsx` in package.json → where the framework's JSX runtime is. */
export const SOURCES = { preact: 'preact', react: 'react', hono: 'hono/jsx' } as const;
export type Framework = keyof typeof SOURCES;
export const FRAMEWORKS = ['preact', 'react', 'hono'] as const satisfies Framework[];

/** `btn` in button.module.css → `najimu-button-btn`; the file's name is not said twice. */
export function fixedName(file: string, name: string): string {
  return name === file || name.startsWith(`${file}-`) ? `najimu-${name}` : `najimu-${file}-${name}`;
}

/**
 * Renames the classes in the selectors of a CSS Module, and gives the map for the script. The names are
 * fixed here, not hashed by the app's bundler: a page that hono/jsx renders on the server has no bundler.
 */
export function fixNames(file: string, css: string): { css: string; names: Map<string, string> } {
  const names = new Map<string, string>();
  const fixed = css.replaceAll(/\/\*[\s\S]*?\*\//gu, '').replaceAll(/[^{};]+(?=\{)/gu, (selector) =>
    selector.replaceAll(/\.(?<name>-?[a-z_][\w-]*)/giu, (_, name: string) => {
      names.set(name, fixedName(file, name));
      return `.${fixedName(file, name)}`;
    }),
  );
  return { css: fixed, names };
}

/** A CSS file with what it imports in place: each package brings all of its CSS itself. */
export async function readCss(path: string): Promise<string> {
  const css = await Bun.file(path).text();
  const imported = /@import url\("(?<from>[^"]+)"\);/gu;
  const parts = await Promise.all(
    Array.from(css.matchAll(imported), async ({ groups }) =>
      readCss(await Bun.resolve(groups?.['from'] ?? '', dirname(path))),
    ),
  );
  return css.replaceAll(imported, () => parts.shift() ?? '');
}

/** Everything of Najimu is in one layer, so the app's own CSS wins over it. */
export const layer = (css: string): string => `@layer najimu {\n${css}\n}\n`;

/** The tokens. Each component that brings its CSS brings these too, so that it needs no provider. */
export const TOKENS = '@najimu/theme/styles.css';

/**
 * A script without the names of the framework that it does not use. `#jsx` is one file with all of them,
 * and Bun keeps that whole list. A React server component must not even name `useState`.
 */
function onlyUsedHooks(js: string): string {
  const imports =
    /(?<![\w$.])import ?\{(?<names>[^}]+)\} ?from ?"(?:preact|react|hono\/jsx)[^"]*";\n?/gu;
  const rest = js.replaceAll(imports, '');
  return js.replaceAll(imports, (statement, names: string) => {
    const all = names.split(',').map((name) => name.trim());
    const used = all.filter((name) =>
      new RegExp(
        `(?<![.\\w$])${RegExp.escape(name.split(' as ').at(-1) ?? name)}(?![\\w$])`,
        'u',
      ).test(rest),
    );
    return used.length === 0 ? '' : statement.replace(names, () => ` ${used.join(', ')} `);
  });
}

/**
 * Without the spaces and with shorter syntax, the scripts are a fifth smaller to install. The names
 * stay: a component keeps its name in the framework's developer tools and in a stack trace. The app's
 * own bundler shortens them, and drops what it does not use: that needs the `@__PURE__` comments, which
 * go away with the spaces unless they are asked for.
 */
const SMALLER = {
  minify: { whitespace: true, syntax: true, identifiers: false },
  emitDCEAnnotations: true,
} satisfies Partial<Bun.BuildConfig>;

/** Bun would put its own value here. Whether an app is in development only the bundler of the app knows. */
const LEFT_TO_THE_APP = { 'process.env.NODE_ENV': 'process.env.NODE_ENV' };
/** The files of a build: name → text. */
export async function outputs(config: Bun.BuildConfig): Promise<Map<string, string>> {
  const { outputs: files } = await Bun.build({ ...SMALLER, define: LEFT_TO_THE_APP, ...config });
  if (files.length === 0) throw new Error('nothing was built');
  return new Map(
    await Promise.all(
      files.map(async (file): Promise<[string, string]> => {
        const text = await file.text();
        if (!file.path.endsWith('.js')) return [basename(file.path), text];
        const js = await markPure(onlyUsedHooks(text));
        // A single file gets the check from the core that it imports
        return [basename(file.path), config.splitting === true ? withCheck(js) : js];
      }),
    ),
  );
}

/**
 * The framework and the other packages stay imports. All packages of an app then have one core between
 * them, and with it the same provider.
 */
export const siblings = (framework: Framework): BunPlugin => ({
  name: 'siblings',
  setup(build) {
    // The app brings the framework: its JSX runtime stays an import, under its own name
    build.onResolve({ filter: /^#jsx\/./u }, ({ path }) => ({
      path: path.replace('#jsx', SOURCES[framework]),
      external: true,
    }));
    build.onResolve({ filter: /^#(?:core|ui|files)(?:\/internal)?$/u }, ({ path }) => {
      const [name = '', ...internal] = path.slice(1).split('/');
      return { path: ['@najimu', name, framework, ...internal].join('/'), external: true };
    });
  },
});
/** For `external` of a build. */
export const EXTERNAL = [...FRAMEWORKS.flatMap((name) => [name, `${name}/*`]), 'react-dom'];
