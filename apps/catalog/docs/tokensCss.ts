/**
 * The CSS of the tokens as text. `tokenTable.ts` calls this while the catalog is bundled (a macro of Bun), and gets
 * the text in its place. Importing the CSS `with { type: 'text' }` would be shorter, but then the dev server of Bun
 * 1.5.0 leaves the same CSS out of the page, and all stories lose their colors and spacing.
 */
import { join } from 'node:path';

const TOKENS = join(import.meta.dir, '../../../packages/theme/src/tokens');

export async function tokensCss(): Promise<string> {
  const files = await Promise.all(
    ['base.css', 'purpose.css'].map((name) => Bun.file(join(TOKENS, name)).text()),
  );
  return files.join('\n');
}
