/**
 * Declarations without the imports that nothing uses. `dts-bundle-generator`
 * keeps the imports of every file it reads. A type of another package, or one more file with a type of the
 * framework, brings `JSX` a second time from another place, which TypeScript refuses.
 */
export function onlyUsed(dts: string): string {
  const imports = /^import \{ (?<names>[^}]+) \} from (?<from>.+);$/gmu;
  const rest = dts.replaceAll(imports, '');
  const seen = new Set<string>();
  return dts.replaceAll(imports, (_, names: string, from: string) => {
    const used = names
      .split(', ')
      .filter((name) => !seen.has(name) && new RegExp(`(?<![.\\w])${name}\\b`, 'u').test(rest));
    used.forEach((name) => {
      seen.add(name);
    });
    return used.length === 0 ? '' : `import { ${used.join(', ')} } from ${from};`;
  });
}
