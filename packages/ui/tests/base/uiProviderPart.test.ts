/** `page={false}`: a few parts of Najimu in a page that has a theme of its own. Nothing outside of them changes. */
import { afterEach, expect, test } from 'bun:test';

import { get } from '../../../../tests/chooseLists';
import { flush, setupDom } from '../../../../tests/dom';
import type { ComponentChildren } from '../../../../tests/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/preact');
const ui = await import('../../jsx/index');
const { TurnPad, devtoolsJa } = await import('../../../devtools/src/index');

const page = (): HTMLElement => document.documentElement;
/** All that a provider could have written there. */
const written = (): string[] =>
  page()
    .getAttributeNames()
    .map((name) => `${name}=${page().getAttribute(name) ?? ''}`);
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(60);
};
const box = (id = 'here'): HTMLElement => {
  const around = get(`#${id}`).parentElement;
  if (around === null) throw new Error('no provider');
  return around;
};
const theme = (id?: string): string | undefined => box(id).dataset['najimuTheme'];

type Ui = ReturnType<typeof ui.useUi>;
const seen: { ui?: Ui } = {};
const now = (): Ui => {
  if (seen.ui === undefined) throw new Error('nothing was drawn');
  return seen.ui;
};
function Look({ id }: { id: string }) {
  seen.ui = ui.useUi();
  return jsx('i', { id });
}
const part = (props: Partial<Parameters<typeof ui.UiProvider>[0]> = {}) =>
  jsx(ui.UiProvider, { page: false, children: jsx(Look, { id: 'here' }), ...props });

afterEach(async () => {
  await draw(null);
  page()
    .getAttributeNames()
    .forEach((name) => {
      page().removeAttribute(name);
    });
});

test.each([[[]], [['data-najimu-theme=dark', 'style=--najimu-accent: red;', 'lang=fr']]])(
  'the page keeps what it has, with a theme and tokens in the provider: %j',
  async (own) => {
    own.forEach((one) => {
      const at = one.indexOf('=');
      page().setAttribute(one.slice(0, at), one.slice(at + 1));
    });
    await draw(part({ locale: 'ja-JP', theme: 'light', tokens: { accent: '#0f7b4d' } }));
    expect(written()).toEqual(own);
    expect(theme()).toBe('light');
    expect(box().style.getPropertyValue('--najimu-accent')).toBe('#0f7b4d');
    now().setTheme('dark');
    await flush(60);
    expect(theme()).toBe('dark');
    expect(written()).toEqual(own);
    await draw(null);
    expect(written()).toEqual(own);
  },
);

test('it still hands down the language and the words, to the parts of any package', async () => {
  await draw(
    part({
      locale: 'ja-JP',
      words: { ja: devtoolsJa },
      children: jsx(TurnPad, { angle: 'front', onAngle: () => undefined }),
    }),
  );
  const pad = get('[aria-roledescription], [role], [aria-label]');
  expect(pad.outerHTML).toMatch(/[ぁ-んァ-ヶ一-龠]/u);
  expect(written()).toEqual([]);
});

test('without a theme it has that of the page, until one is chosen in it', async () => {
  await draw(part());
  expect(theme()).toBeUndefined();
  now().setLocale('ja-JP');
  await flush(60);
  expect([theme(), box().lang]).toEqual([undefined, 'ja-JP']);
  // The one it already says, but nobody has chosen it yet
  now().setTheme('light');
  await flush(60);
  expect(theme()).toBe('light');
  now().setLocale('en-US');
  await flush(60);
  expect([theme(), box().lang]).toEqual(['light', 'en-US']);
});

test('with tokens alone, what is made of a color is made again from that of the app', async () => {
  await draw(part({ tokens: { accent: '#0f7b4d' } }));
  // Matches `[data-najimu-theme]`, but no theme by name
  expect(theme()).toBe('');
});

test('a provider inside has the theme of the page as well, or its own', async () => {
  const inner = (id: string, props = {}) =>
    jsx(ui.UiProvider, { key: id, locale: 'en-US', ...props, children: jsx(Look, { id }) });
  await draw(part({ children: [inner('plain'), inner('dark', { theme: 'dark' })] }));
  expect([theme('plain'), theme('dark')]).toEqual([undefined, 'dark']);
  await draw(part({ theme: 'dark', children: [inner('plain')] }));
  expect(theme('plain')).toBe('dark');
  expect(written()).toEqual([]);
});

test('a provider inside another one writes nothing on the page in any case', async () => {
  await draw(
    jsx(ui.UiProvider, {
      theme: 'dark',
      children: part({ theme: 'light', tokens: { radius: 9 } }),
    }),
  );
  expect(written()).toEqual(['data-najimu-theme=dark']);
});

test('switched off later, it takes back what it wrote', async () => {
  await draw(part({ page: true, theme: 'dark', tokens: { radius: 9 } }));
  expect(page().dataset['najimuTheme']).toBe('dark');
  expect(page().style.getPropertyValue('--najimu-radius-s')).toBe('9px');
  await draw(part({ theme: 'dark', tokens: { radius: 9 } }));
  expect(page().dataset['najimuTheme']).toBeUndefined();
  expect(page().style.getPropertyValue('--najimu-radius-s')).toBe('');
});
