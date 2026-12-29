/** Widgets that the user takes from a list, and what is there to look at. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/dom';
import { press } from '../../../tests/dragPage';
import { all, clear, draw, named, one } from '../../../tests/stage';
import type { WidgetPlace } from '../src/index';

setupDom();
const { WidgetDashboard } = await import('../src/index');
const { cells, contentOf, edit, FIRST, panel, said, WIDGETS } = await import('./widgetPage');

afterEach(clear);

describe('to look at', () => {
  test('shows each widget in its place, with what the user has set', () => {
    draw(WidgetDashboard, {
      label: 'Shop',
      widgets: WIDGETS,
      items: [
        ...FIRST,
        { id: 'b', widget: 'orders', column: 1, row: 9, title: 'Mine', settings: { days: 2 } },
        { id: 'x', widget: 'gone' },
        { id: 'y', widget: 'toString' },
      ],
      actions: ({ id }: WidgetPlace) => `more of ${id}`,
    });
    expect(cells()).toEqual(['a 1,1 3x3', 'c 7,1 3x3', 'b 1,9 3x3']);
    expect(all('h2').map((el) => el.textContent)).toEqual(['Orders', 'Clock', 'Mine']);
    expect(contentOf('a')).toBe('board Orders {"note":"none","days":7,"shape":"line"}');
    expect(contentOf('b')).toBe('board Mine {"note":"none","days":2,"shape":"line"}');
    expect(all('.najimu-actions').map((el) => el.textContent)).toContain('more of b');
    // Nothing to edit with
    expect(all('button, [role="button"], [role="complementary"]')).toHaveLength(0);
  });
  test('says what the app wants when there is nothing on it', () => {
    draw(WidgetDashboard, { label: 'Shop', widgets: WIDGETS, items: [], empty: 'Nothing yet' });
    expect(one('.najimu-stage').textContent).toBe('Nothing yet');
  });
  test('shows one over the whole page', async () => {
    draw(WidgetDashboard, { label: 'Shop', widgets: WIDGETS, items: FIRST, enlargeable: true });
    named('Enlarge Orders').click();
    await flush();
    expect(one('dialog').textContent).toContain('large Orders');
  });
});

describe('the list beside it', () => {
  test('has every widget with a picture, its name and a few words', () => {
    edit();
    const list = named('Widgets');
    expect([...list.querySelectorAll('li')].map((el) => el.textContent)).toEqual([
      'list Orders {"note":"none","days":7,"shape":"line"}OrdersHow many there were',
      'a clockClock',
    ]);
  });
  test('a press adds one to the first room, also once more', async () => {
    const { last } = edit([FIRST[0] ?? { id: 'a', widget: 'orders' }]);
    named('Add Orders').click();
    await flush();
    press(named('Add Orders'), 'Enter');
    await flush();
    expect(cells()).toEqual(['a 1,1 3x3', 'orders 4,1 3x3', 'orders-2 7,1 3x3']);
    expect(last().at(-1)).toEqual({
      id: 'orders-2',
      widget: 'orders',
      column: 7,
      row: 1,
      width: 3,
      height: 3,
    });
    expect(said()).toBe('Orders added');
  });
  test('closes and opens', async () => {
    edit();
    const opener = all('button').find((el) => el.textContent === 'Widgets');
    expect(opener?.getAttribute('aria-expanded')).toBe('true');
    opener?.click();
    await flush();
    expect(named('Widgets').className).toContain('is-closed');
    expect(opener?.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('with little room', () => {
  /** What is in the dashboard is this much wider than its place. */
  const over = (px: number): void => {
    const stage = one('.najimu-stage');
    Object.defineProperty(stage, 'clientWidth', { configurable: true, value: 600 });
    Object.defineProperty(stage, 'scrollWidth', { configurable: true, value: 600 + px });
  };
  const isOpen = () => !named('Widgets').className.includes('is-closed');
  const openSettings = async (px: number): Promise<void> => {
    edit();
    over(px);
    named('Edit Orders').click();
    await flush();
  };
  const closeSettings = async (): Promise<void> => {
    panel()[0]?.querySelector<HTMLElement>('[aria-label="Close"]')?.click();
    await flush();
  };
  test('the list closes for the settings, and comes back after them', async () => {
    await openSettings(200);
    expect(isOpen()).toBe(false);
    named('Edit Clock').click();
    await flush();
    expect(isOpen()).toBe(false);
    await closeSettings();
    expect(isOpen()).toBe(true);
  });
  test('both stay where there is room for them, or where the user wants both', async () => {
    await openSettings(0);
    expect(isOpen()).toBe(true);
    clear();
    await openSettings(200);
    all('button')
      .find((el) => el.textContent === 'Widgets')
      ?.click();
    await flush();
    expect([isOpen(), panel().length]).toEqual([true, 1]);
    await closeSettings();
    expect(isOpen()).toBe(true);
  });
  test('a list that the user closed stays closed', async () => {
    edit();
    named('Widgets').querySelector<HTMLElement>('[aria-label="Close"]')?.click();
    await flush();
    named('Edit Orders').click();
    await flush();
    await closeSettings();
    expect(isOpen()).toBe(false);
  });
});
