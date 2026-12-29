/** Widgets that the user takes from a list, and what is there to look at. */
import { afterEach, describe, expect, spyOn, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/dom';
import { press } from '../../../tests/dragPage';
import { all, clear, draw, named, one } from '../../../tests/stage';
import type { WidgetPlace } from '../src/index';

setupDom();
const { WidgetDashboard } = await import('../src/index');
const { cells, CELLS, contentOf, edit, FIRST, panel, said, WIDGETS } = await import('./widgetPage');

afterEach(clear);

describe('to look at', () => {
  test('shows each widget in its place, with what the user has set', () => {
    draw(WidgetDashboard, {
      label: 'Shop',
      widgets: WIDGETS,
      cells: CELLS,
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
  test('is below the dashboard in a narrow place, where all of it is still there', async () => {
    const width = spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 700, 400),
    );
    edit();
    await flush();
    expect(named('Widgets').className).toContain('is-below');
    expect(named('Widgets').querySelectorAll('[role="separator"]')).toHaveLength(0);
    named('Edit Orders').click();
    await flush();
    // The settings are at the side in every width
    expect(panel()[0]?.className).toContain('is-end');
    expect(panel()[0]?.className).not.toContain('is-below');
    width.mockRestore();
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
