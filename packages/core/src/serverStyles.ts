/**
 * The CSS of the packages, for `UiProvider` to draw. Only on a server of hono/jsx, which has no bundler
 * for CSS, does a package give its own when it is imported (scripts/library/build.ts). Everywhere else
 * each component imports its CSS, and there is nothing here.
 */
const given = new Map<string, string>();

/** Once for each package, by its name: the packages it is built on come before it. */
export function giveStyles(name: string, css: string): void {
  given.set(name, css);
}

export const givenStyles = (): string => [...given.values()].join('\n');
