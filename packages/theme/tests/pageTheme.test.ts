/** What `UiProvider page={false}` leaves on its element, in a real Chrome with the tokens: the colors are those around it. */
import { afterAll, beforeAll, expect, test } from 'bun:test';

import { warmChrome } from '../../../tests/support/chrome';
import { chrome } from '../../icons/tests/page';

warmChrome();

const TOKENS = new URL('../src/tokens/', import.meta.url).pathname;
let view: Bun.WebView;
beforeAll(async () => {
  const names = await Array.fromAsync(new Bun.Glob('*.css').scan(TOKENS));
  const css = await Promise.all(names.map((name) => Bun.file(TOKENS + name).text()));
  const page = `<!doctype html><html data-najimu-theme="dark"><meta charset="utf-8"><style>${css.join('')}</style>
<b id="page"></b><div><b id="plain"></b></div>
<div data-najimu-theme="" style="--najimu-accent: rgb(1, 2, 3)"><b id="tokens"></b></div>
<div data-najimu-theme="light"><b id="light"></b></div>`;
  view = chrome();
  await view.navigate(`data:text/html;base64,${Buffer.from(page).toString('base64')}`);
}, 60_000);
afterAll(() => view.close());

const color = (id: string, name: string): Promise<string> =>
  view.evaluate<string>(`(() => {
    const el = document.getElementById('${id}');
    el.style.color = 'var(--najimu-${name})';
    return getComputedStyle(el).color;
  })()`);

test('without a theme and with tokens alone, the text has the color of the page', async () => {
  const dark = await color('page', 'text');
  expect(await color('light', 'text')).not.toBe(dark);
  expect(await color('plain', 'text')).toBe(dark);
  expect(await color('tokens', 'text')).toBe(dark);
});

test('what the browser draws goes with the theme that is written on the page', async () => {
  const scheme = (theme: string): Promise<string> =>
    view.evaluate<string>(`(() => {
      const root = document.documentElement;
      const before = root.dataset.najimuTheme;
      root.dataset.najimuTheme = '${theme}';
      const found = getComputedStyle(root).colorScheme;
      root.dataset.najimuTheme = before;
      return found;
    })()`);
  expect(await scheme('dark')).toBe('dark');
  expect(await scheme('light')).toBe('light');
});

test('what is made of the accent goes with the accent of the tokens', async () => {
  expect(await color('tokens', 'bar-selected')).toBe('rgb(1, 2, 3)');
  expect(await color('plain', 'bar-selected')).toBe(await color('page', 'accent'));
});
