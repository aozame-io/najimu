/**
 * In the package each component brings its own stylesheet, so their order is the order of the app's
 * imports. The components have to look the same in any order.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { join } from 'node:path';

import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages();
}, PACK_TIME);
afterAll(() => pages.close());

/** Runs in the page: what looks different from styles.css, for each order of the stylesheets. */
function differences(base: string, orders: readonly string[][]): string[] {
  const whole = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
  const style = document.createElement('style');
  const still = document.createElement('style');
  still.textContent = '* { transition: none !important; animation: none !important; }';
  document.head.append(style, still);
  document.querySelectorAll('dialog, details').forEach((el) => {
    el.setAttribute('open', '');
  });
  // One of each kind of element is enough, and sizes follow from the rest
  const kinds = new Map<string, Element>();
  document.querySelectorAll('body *').forEach((el) => {
    if (el.closest('svg') !== null && el.localName !== 'svg') return;
    const key = [el, el.parentElement]
      .map((e) =>
        [e?.localName, e?.getAttribute('class'), ...(e?.getAttributeNames() ?? [])].join(','),
      )
      .join('>');
    if (!kinds.has(key)) kinds.set(key, el);
  });
  const names = [...getComputedStyle(document.body)].filter(
    (name) => !/^--|size|origin|inset|top|left|right|bottom|webkit/u.test(name),
  );
  const look = (): string[][] =>
    [...kinds.values()].map((el) => {
      const computed = getComputedStyle(el);
      return names.map((name) => computed.getPropertyValue(name));
    });
  const expected = look();
  if (whole !== null) whole.disabled = true;
  const found = new Set<string>();
  const elements = [...kinds.values()];
  orders.forEach((order) => {
    style.textContent = [base, ...order].join('\n');
    look().forEach((values, i) =>
      values.forEach((value, j) => {
        const was = expected[i]?.[j];
        if (value !== was)
          found.add(`${elements[i]?.getAttribute('class')} ${names[j]}: ${was} / ${value}`);
      }),
    );
  });
  return [String(elements.length), ...found];
}

test('the order of the stylesheets does not change how a component looks', async () => {
  const folder = join(pages.modules, '@najimu');
  const names = await Array.fromAsync(new Bun.Glob('*/styles/*.css').scan({ cwd: folder }));
  const css = await Promise.all(
    names.toSorted().map((name) => Bun.file(join(folder, name)).text()),
  );
  const base = await Bun.file(join(folder, 'theme/styles.css')).text();
  // The names' order, its reverse, and two mixed ones
  const mixed = (seed: number): string[] =>
    css.toSorted((a, b) => Bun.hash.crc32(a, seed) - Bun.hash.crc32(b, seed));
  const orders = [css, css.toReversed(), mixed(1), mixed(2)];
  await pages.load('react', false);
  const [count, ...found] = JSON.parse(
    await pages.view.evaluate<string>(
      `JSON.stringify((${differences.toString()})(${JSON.stringify(base)}, ${JSON.stringify(orders)}))`,
    ),
  ) as string[];
  expect(Number(count)).toBeGreaterThan(200);
  expect(found).toEqual([]);
}, 30_000);

/** Runs in the page: the weight and the color of a tab, and the font of a button of the app itself. */
function looks(orders: readonly string[][]): string[] {
  document.head.innerHTML = '<style></style>';
  document.body.innerHTML =
    '<div style="font: 20px serif; color: red"><button class="najimu-tabs-tab">Tab</button><button>Own</button></div>';
  const style = document.querySelector('style');
  const [tab, own] = document.querySelectorAll('button');
  return orders.map((order) => {
    if (style === null || tab === undefined || own === undefined) return '';
    style.textContent = order.join('\n');
    const { fontWeight, color } = getComputedStyle(tab);
    return [fontWeight, color, getComputedStyle(own).fontSize].join(' ');
  });
}

test('a reset in the layer that the guide names takes nothing from the components, in any order', async () => {
  const guide = await Bun.file(join(import.meta.dir, '../../../docs/install.md')).text();
  const layered = /^@layer najimu\.reset \{\n(?<rules>[\s\S]+?)^\}\n/mu.exec(guide);
  const [reset = '', rules = ''] = [layered?.[0], layered?.groups?.['rules']];
  const css = await Bun.file(join(pages.modules, '@najimu/ui/styles.css')).text();
  await pages.load('react', false);
  const orders = [[css], [reset, css], [css, reset], [css, rules]];
  const [without, first, last, outside] = JSON.parse(
    await pages.view.evaluate<string>(
      `JSON.stringify((${looks.toString()})(${JSON.stringify(orders)}))`,
    ),
  ) as string[];
  const tab = without?.replace(/ \S+$/u, '');
  // The button of the app has the font of the reset, and the tab its own weight and color
  expect([first, last]).toEqual([`${tab} 20px`, `${tab} 20px`]);
  expect(without).not.toEndWith(' 20px');
  // Outside of a layer it wins, as all CSS of the app does
  expect(outside).toBe('400 rgb(255, 0, 0) 20px');
}, 30_000);
