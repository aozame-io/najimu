/** What the build and the package share: the frameworks, and the class names in the stylesheet. */

/** The condition of `#jsx` in package.json → where the framework's JSX runtime is. */
export const SOURCES = { preact: 'preact', react: 'react', hono: 'hono/jsx' } as const;
export type Framework = keyof typeof SOURCES;
export const FRAMEWORKS = ['preact', 'react', 'hono'] as const satisfies Framework[];

/** `bar` in chart.module.css → `najimu-chart-bar`; the file's name is not said twice. */
function fixedName(file: string, name: string): string {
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
