/**
 * Draws every story as a server does, without a page, and writes what came out (packages/catalog/tests/server.test.ts):
 * `bun --conditions=<react|hono> serverStories.ts <react|hono> <file>`. The condition is why this is a
 * process of its own. With React it then starts each story on its HTML, as a browser does.
 */
import { join } from 'node:path';

import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { ReactNode } from 'react';

// oxlint-disable-next-line import/no-unassigned-import -- the names of the classes
import './cssModules';

/** What one story gave: its HTML, or why there is none, and what React said when it started on it. */
export type Drawn = { html?: string; error?: string; started?: string[] };

type Part = (props: Record<string, unknown>) => unknown;
type Story = {
  args?: Record<string, unknown>;
  render?: (args: unknown, context: unknown) => unknown;
};
type Meta = Story & { component?: Part };

const STORIES = join(import.meta.dir, '../packages/catalog/stories');
const [framework, out] = process.argv.slice(2);
if (out === undefined) throw new Error('usage: serverStories.ts <react|hono> <file>');

/** Ten in the morning in Los Angeles, and three at night of the next day in Tokyo. */
const NOW = Date.UTC(2026, 11, 22, 18);
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...given: [] | [number | string]) {
    // `new Date(2026, 11, 22)` comes with more than one, which the type of the parent takes too
    super(...((given.length === 0 ? [NOW] : given) as [number]));
  }
  static override now(): number {
    return NOW;
  }
} as DateConstructor;
process.env.TZ = 'America/Los_Angeles';

const files = await Array.fromAsync(new Bun.Glob('**/*.stories.tsx').scan(STORIES));
const parts = new Map<string, { part: Part; props: Record<string, unknown> }>();
// oxlint-disable-next-line no-restricted-syntax -- in the same order each time
for (const file of files.toSorted()) {
  // oxlint-disable-next-line no-await-in-loop -- 同上
  const { default: meta, ...stories } = (await import(join(STORIES, file))) as {
    default: Meta;
  } & Record<string, Story>;
  Object.entries(stories).forEach(([name, story]) => {
    const args = { ...meta.args, ...story.args };
    const render = story.render ?? meta.render;
    const context = { args, globals: {}, parameters: {}, loaded: {} };
    parts.set(
      `${file.replace('.stories.tsx', '')} ${name}`,
      render === undefined
        ? { part: meta.component ?? (() => null), props: args }
        : { part: () => render(args, context), props: {} },
    );
  });
}

/** No story: it says another day in the browser than on the server, which React has to hear. */
const addClock = (make: (tag: 'p', props: null, text: string) => unknown): void => {
  const part = (): unknown => make('p', null, String(new Date().getDate()));
  parts.set('(clock)', { part, props: {} });
};

const drawn: Record<string, Drawn> = {};
const drawAll = (draw: (part: Part, props: Record<string, unknown>) => string): void => {
  parts.forEach(({ part, props }, id) => {
    try {
      drawn[id] = { html: draw(part, props) };
    } catch (error) {
      drawn[id] = { error: String(error) };
    }
  });
};

/** What the viewers miss in happy-dom, which draws nothing. */
const NOT_OF_REACT = /^THREE\.|showPopover|^NotSupportedError/u;

async function startOnHtml(): Promise<void> {
  // oxlint-disable-next-line import/no-extraneous-dependencies -- the packages have it
  const { createElement, useEffect } = await import('react');
  const { hydrateRoot } = await import('react-dom/client');
  // The browser is in another time zone than the server
  process.env.TZ = 'Asia/Tokyo';
  GlobalRegistrator.register({ url: 'http://localhost/', width: 1024, height: 768 });
  // No server is behind it, and how a machine says so differs: the files of the stories stay on their way
  const fetchNothing = (): Promise<Response> => Promise.withResolvers<Response>().promise;
  globalThis.fetch = Object.assign(fetchNothing, { preconnect: () => undefined });
  Object.defineProperty(document, 'fonts', { value: new EventTarget(), configurable: true });
  /** Around the story, and so the last to say that it has started. */
  const Started = ({ children, onStart }: { children?: ReactNode; onStart: () => void }) => {
    useEffect(onStart, [onStart]);
    return children;
  };
  // oxlint-disable-next-line no-restricted-syntax -- one after the other, to know whose words they are
  for (const [id, { part, props }] of parts) {
    const { html } = drawn[id] ?? {};
    if (html === undefined) continue;
    const said: string[] = [];
    const hear = (...words: unknown[]): void => {
      // React fills the gaps of its first text with the others
      const text = words.map(String).join('\n');
      if (!NOT_OF_REACT.test(text)) said.push(text);
    };
    console.error = hear;
    const box = document.createElement('div');
    box.innerHTML = html;
    document.body.append(box);
    // Taking it away before it has started is an error of its own
    const { promise, resolve } = Promise.withResolvers<undefined>();
    const story = createElement(part as () => null, props);
    const root = hydrateRoot(
      box,
      createElement(Started, { onStart: () => resolve(undefined) }, story),
      {
        onRecoverableError: hear,
        onUncaughtError: (error) => {
          hear(error);
          resolve(undefined);
        },
        onCaughtError: hear,
      },
    );
    // oxlint-disable-next-line no-await-in-loop -- 同上
    await promise;
    // oxlint-disable-next-line no-await-in-loop -- 同上
    await Bun.sleep(5);
    root.unmount();
    box.remove();
    if (said.length > 0) drawn[id] = { html, started: said };
  }
}

if (framework === 'react') {
  // oxlint-disable-next-line import/no-extraneous-dependencies -- the packages have it
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  // Heard again when it starts
  console.error = () => undefined;
  addClock(createElement);
  drawAll((part, props) => renderToString(createElement(part as () => null, props)));
  await startOnHtml();
} else {
  const { jsx } = await import('hono/jsx');
  addClock(jsx);
  drawAll((part, props) => String(jsx(part, props)));
}
await Bun.write(out, JSON.stringify(drawn));
// Timers and downloads of the stories go on
// oxlint-disable-next-line unicorn/no-process-exit -- 同上
process.exit(0);
