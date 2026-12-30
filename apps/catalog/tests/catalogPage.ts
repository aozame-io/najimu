/** The built catalog in a page of its own, for the tests that go through every story (a11y*.test.ts and motion.test.ts). */
import { afterAll, beforeAll } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { warmChrome } from '../../../tests/support/chrome';
import { CATALOG } from './built';

export type Result = { status: string; error?: string };

/**
 * The stories are gone through in parts, each a test with a time limit of its own: one test for all
 * of them comes nearer to its limit with every story that is added.
 */
export const PARTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type CatalogPage = {
  view: () => Bun.WebView;
  /** What the page is told of the user's settings. What is not given goes back to the default. */
  media: (settings: {
    'forced-colors'?: 'active';
    'prefers-reduced-motion'?: 'reduce';
  }) => Promise<unknown>;
  /** Draws each story of a part, runs its play function and axe, then `look`. Returns what is wrong, by story. */
  onEach: (
    part: number,
    theme: 'Light' | 'Dark',
    look: (id: string) => Promise<string[]>,
  ) => Promise<string[]>;
};

/** Until the page can draw stories: `__SOROE__` is what `soroe test` drives it with. */
async function waitForRuntime(view: Bun.WebView, until = Date.now() + 30_000): Promise<void> {
  if (await view.evaluate<boolean>(`typeof globalThis.__SOROE__?.test === 'function'`)) return;
  if (Date.now() > until) throw new Error('the catalog did not start');
  await Bun.sleep(50);
  await waitForRuntime(view, until);
}

/**
 * Builds the catalog and opens it before the tests of a file. Each file has its own page, so that
 * `bun test --parallel` goes through the stories in several pages at once. `hasAxe: false` leaves axe out,
 * for what does not change with it.
 */
export function catalogPage({ hasAxe = true, parts = PARTS.length } = {}): CatalogPage {
  let dir: string;
  let view: Bun.WebView;
  let server: Bun.Server<undefined>;
  let stories: string[];

  warmChrome();
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'najimu-a11y-'));
    await Bun.$`bunx --bun soroe build -o ${dir}`.cwd(CATALOG).quiet();
    const index = (await Bun.file(join(dir, 'index.json')).json()) as {
      entries: Record<string, { id: string; type: string }>;
    };
    stories = Object.values(index.entries)
      .filter(({ type }) => type === 'story')
      .map(({ id }) => id)
      // Not as in the sidebar, where all that film and record are together: the pages would draw them at once
      .toSorted();
    server = Bun.serve({
      port: 0,
      fetch: (request) => new Response(Bun.file(join(dir, new URL(request.url).pathname))),
    });
    const path = process.env['BUN_CHROME_PATH'];
    const argv = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
    view = new Bun.WebView({
      backend:
        path === undefined || path === ''
          ? { type: 'chrome', url: false, argv }
          : { type: 'chrome', url: false, path, argv },
      width: 800,
      height: 600,
    });
    await view.navigate(`${server.url.href}iframe.html`);
    await waitForRuntime(view);
    // Where @soroe/addon-a11y puts its check
    if (!hasAxe)
      await view.evaluate(`Reflect.deleteProperty(globalThis, Symbol.for('soroe.a11y.run'))`);
    // Else the page has no focus events once the Tab key has left it for the browser's own buttons
    await view.cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
  }, 60_000);
  afterAll(async () => {
    view.close();
    await server.stop(true);
    await rm(dir, { recursive: true, force: true });
  });

  return {
    view: () => view,
    media: (settings) =>
      view.cdp('Emulation.setEmulatedMedia', {
        features: (['forced-colors', 'prefers-reduced-motion'] as const).map((name) => ({
          name,
          value: settings[name] ?? '',
        })),
      }),
    async onEach(part, theme, look) {
      const mine = stories.filter((_, at) => at % parts === part - 1);
      if (mine.length === 0) return ['the catalog has no stories'];
      const wrong: string[] = [];
      // oxlint-disable-next-line no-restricted-syntax -- 1 つのページで順に描く
      for (const id of mine) {
        // oxlint-disable-next-line no-await-in-loop -- 同上
        const { status, error, ...rest } = await view.evaluate<Result>(
          `globalThis.__SOROE__.test(${JSON.stringify(id)}, ${JSON.stringify({ theme })})`,
        );
        if (status !== 'passed') wrong.push(`${id}: ${error ?? JSON.stringify(rest)}`);
        // oxlint-disable-next-line no-await-in-loop -- 同上
        const found = await look(id);
        wrong.push(...found.map((text) => `${id}: ${text}`));
      }
      return wrong;
    },
  };
}

/**
 * Four pages that share the stories, for a test that waits more than it works. Returns what is wrong on all
 * of them. `look` gets the page that the story is on.
 */
export function catalogPages(): (
  look: (page: CatalogPage, id: string) => Promise<string[]>,
) => Promise<string[]> {
  const pages = Array.from({ length: 4 }, () => catalogPage({ hasAxe: false, parts: 4 }));
  return async (look) => {
    const wrong = await Promise.all(
      pages.map((page, at) => page.onEach(at + 1, 'Light', (id) => look(page, id))),
    );
    return wrong.flat();
  };
}
