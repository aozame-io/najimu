/** `emulatePage`: the page under other conditions, and exactly as it was afterwards (happy-dom). */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../tests/support/dom';
import { emulateQuery } from '../src/page/mediaQuery';

setupDom();
const { emulatePage } = await import('../src/page/index');

const ALWAYS = '(min-width: 0px)';
const NEVER = '(max-width: -1px)';

describe('a media query under other conditions', () => {
  test('answers for the preference that is shown, and leaves the others to the browser', () => {
    const dark = { colorScheme: 'dark' } as const;
    expect(emulateQuery('(prefers-color-scheme: dark)', dark)).toBe(ALWAYS);
    expect(emulateQuery('( Prefers-Color-Scheme : LIGHT ) and (hover)', dark)).toBe(
      `${NEVER} and (hover)`,
    );
    expect(emulateQuery('(prefers-reduced-motion: reduce)', dark)).toBe(
      '(prefers-reduced-motion: reduce)',
    );
    // Without a value it asks for any preference
    expect(emulateQuery('(prefers-reduced-motion)', { reducedMotion: 'reduce' })).toBe(ALWAYS);
    expect(emulateQuery('(prefers-contrast: less)', { contrast: 'more' })).toBe(NEVER);
  });
  test('as print, what is for paper is for the screen, and the other way around', () => {
    const print = { media: 'print' } as const;
    expect(emulateQuery('print', print)).toBe('screen');
    expect(emulateQuery('only screen and (width > 10px), not print', print)).toBe(
      'only print and (width > 10px), not screen',
    );
    expect(emulateQuery('(--print)', print)).toBe('(--print)');
  });
  test('its lengths in the font size of the browser grow with that size', () => {
    expect(emulateQuery('(min-width: 40em) and (max-width: .5rem)', { textScale: 2 })).toBe(
      '(min-width: 80em) and (max-width: 1rem)',
    );
    expect(emulateQuery('(min-width: 40px)', { textScale: 2 })).toBe('(min-width: 40px)');
  });
});

describe('the page', () => {
  const list = { mediaText: '(prefers-color-scheme: dark)' };
  const linked = { mediaText: 'print' };
  let animations: { playbackRate: number; updatePlaybackRate: (rate: number) => void }[] = [];
  const animation = (playbackRate: number) => ({
    playbackRate,
    updatePlaybackRate(rate: number) {
      this.playbackRate = rate;
    },
  });
  const source = (): string | null | undefined =>
    document.querySelector('source')?.getAttribute('media');
  const scheme = (): string => document.documentElement.style.colorScheme;
  let stop = (): void => undefined;

  beforeEach(() => {
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
    document.body.innerHTML =
      '<picture><source media="(prefers-color-scheme: dark)"><img alt=""></picture>';
    list.mediaText = '(prefers-color-scheme: dark)';
    linked.mediaText = 'print';
    // happy-dom gives the media of a sheet as text: these are sheets as a browser has them
    const inner = { media: linked, cssRules: [] };
    Object.defineProperty(document, 'styleSheets', {
      configurable: true,
      value: [{ media: list, cssRules: [] }, inner],
    });
    Object.assign(document, { getAnimations: () => animations });
  });
  afterEach(() => {
    stop();
    animations = [];
    Reflect.deleteProperty(document, 'styleSheets');
    document.head.replaceChildren();
    document.body.replaceChildren();
  });

  test('in the dark: style sheets, pictures and form controls, and all put back', () => {
    const page = emulatePage();
    ({ stop } = page);
    expect([list.mediaText, source(), scheme()]).toEqual([
      '(prefers-color-scheme: dark)',
      '(prefers-color-scheme: dark)',
      '',
    ]);
    page.apply({ colorScheme: 'dark', media: 'print' });
    expect([list.mediaText, linked.mediaText, source(), scheme()]).toEqual([
      ALWAYS,
      'screen',
      ALWAYS,
      'dark',
    ]);
    // From one to the other it is read as it was written, not as it was changed
    page.apply({ colorScheme: 'light' });
    expect([list.mediaText, linked.mediaText, source(), scheme()]).toEqual([
      NEVER,
      'print',
      NEVER,
      'light',
    ]);
    page.stop();
    expect([list.mediaText, linked.mediaText, source(), scheme()]).toEqual([
      '(prefers-color-scheme: dark)',
      'print',
      '(prefers-color-scheme: dark)',
      '',
    ]);
  });
  test('a page that has one scheme only keeps it', () => {
    document.head.innerHTML = '<meta name="color-scheme" content="light">';
    const page = emulatePage();
    ({ stop } = page);
    page.apply({ colorScheme: 'dark' });
    expect(scheme()).toBe('');
  });
  test('what comes later is changed too, until it is stopped', async () => {
    const page = emulatePage();
    ({ stop } = page);
    page.apply({ colorScheme: 'dark' });
    const add = (): HTMLElement => {
      const late = document.createElement('source');
      late.setAttribute('media', '(prefers-color-scheme: light)');
      document.querySelector('picture')?.append(late);
      return late;
    };
    const late = add();
    await waitFor(() => late.getAttribute('media') === NEVER);
    page.stop();
    expect(late.getAttribute('media')).toBe('(prefers-color-scheme: light)');
    const last = add();
    await flush();
    expect(last.getAttribute('media')).toBe('(prefers-color-scheme: light)');
  });
  test('animations run slower than they were, each by its own speed, and also new ones', async () => {
    const [plain, fast, late] = [animation(1), animation(2), animation(4)];
    animations = [plain, fast];
    const page = emulatePage();
    ({ stop } = page);
    page.apply({ animationSpeed: 0.5 });
    expect([plain.playbackRate, fast.playbackRate]).toEqual([0.5, 1]);
    animations.push(late);
    await waitFor(() => late.playbackRate === 2);
    // Once, however many frames went by
    expect([plain.playbackRate, fast.playbackRate]).toEqual([0.5, 1]);
    page.apply({ animationSpeed: 0 });
    await waitFor(() => plain.playbackRate === 0);
    page.stop();
    expect([plain.playbackRate, fast.playbackRate, late.playbackRate]).toEqual([1, 2, 4]);
  });
});
