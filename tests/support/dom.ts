import { afterAll, beforeAll } from 'bun:test';

/**
 * A browser-like global environment (happy-dom) for the tests that draw. Only the test files that call
 * `setupDom()` get it, and it is removed again after the file. Modules that touch `document` when they
 * are imported must be imported with `await import()` after `setupDom()` has run.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator';

/** happy-dom's browser settings (`register()` takes them; happy-dom itself comes with the registrator). */
type BrowserSettings = NonNullable<
  NonNullable<Parameters<typeof GlobalRegistrator.register>[0]>['settings']
>;

export const ORIGIN = 'http://localhost:6006';

export function setupDom(body = '', settings: BrowserSettings = {}): void {
  beforeAll(() => {
    GlobalRegistrator.register({
      url: `${ORIGIN}/`,
      width: 1024,
      height: 768,
      // iframes never load a page here; the tests stand in for the other window themselves.
      settings: { navigator: { userAgent: 'happy-dom' }, ...settings },
    });
    // happy-dom loads no fonts
    Object.defineProperty(document, 'fonts', { value: new EventTarget(), configurable: true });
    document.body.innerHTML = body;
  });
  afterAll(async () => {
    // Preact starts no new round of effects while one is waiting. An effect of the last test that
    // went with the window would keep the effects of every later file from running
    await flush(60);
    await GlobalRegistrator.unregister();
  });
}

/** Waits for queued microtasks, timers and animation frames (happy-dom runs rAF on a timer). */
export async function flush(ms = 20): Promise<void> {
  // What was asked for just before is drawn first, and the wait counts from there: on a slow
  // machine drawing takes longer than the wait, and its effects would come after it
  await Bun.sleep(0);
  await Bun.sleep(ms);
  // On a slow machine many timers are due at once, and those that they start come after this one:
  // the effects of Preact are the second of two
  await Bun.sleep(1);
  await Bun.sleep(1);
}

/** Polls until `ready()` holds (for work whose duration depends on lazy imports), at most `ms`. */
export async function waitFor(ready: () => boolean, ms = 5000): Promise<void> {
  const end = performance.now() + ms;
  // oxlint-disable-next-line no-restricted-syntax -- いつ終わるか分からないものを待つ
  while (!ready()) {
    if (performance.now() > end) throw new Error('waitFor: timed out');
    // oxlint-disable-next-line no-await-in-loop -- ポーリングなので順番に待つ
    await Bun.sleep(10);
  }
}

/** How Safari tells of the Enter that takes a Japanese word: `isComposing` is already false. */
// oxlint-disable-next-line typescript/no-deprecated -- what Safari does
export const IN_CONVERSION: KeyboardEventInit = { keyCode: 229 };

/** The URL a `fetch` stand-in was called with. */
export function urlOf(input: string | URL | Request): string {
  if (typeof input === 'string') return input;
  return input instanceof URL ? input.href : input.url;
}
