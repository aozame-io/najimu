/** The panel in which the user changes what a widget shows. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../tests/support/dom';
import { press } from '../../../tests/support/dragPage';
import { all, clear, named, one } from '../../../tests/support/stage';
import type { WidgetDraw } from '../src/index';

setupDom();
const { jsx } = await import('../../../tests/support/preact');
const { cells, contentOf, edit, field, panel, said, type, widget } = await import('./widgetPage');

afterEach(clear);

describe('the panel of a widget', () => {
  test('opens with a press, and changes the title and what the app asks for', async () => {
    const { last } = edit();
    expect(panel()).toHaveLength(0);
    named('Edit Orders').click();
    await flush();
    expect(panel()).toHaveLength(1);
    expect(named('Edit Orders').getAttribute('aria-expanded')).toBe('true');
    await type('Title', 'Mine');
    await type('Note', 'hello');
    await type('Days', '');
    await type('Days', '3');
    await type('Shape', 'bar');
    named('Edit Mine');
    field('With the change').click();
    await flush();
    expect(last()[0]).toMatchObject({
      id: 'a',
      title: 'Mine',
      settings: { note: 'hello', days: 3, shape: 'bar', change: true },
    });
    expect(contentOf('a')).toContain('"note":"hello"');
    // Emptied, it has the title of the app again
    await type('Title', ' ');
    expect(last()[0]).not.toHaveProperty('title');
  });
  test('has its place and its size as numbers, for who cannot drag', async () => {
    edit();
    named('Edit Orders').click();
    await flush();
    await type('Column', '3');
    await type('Height', '5');
    expect(cells()[0]).toBe('a 3,1 3x5');
    named('Edit Clock').click();
    await flush();
    expect(all('label').map((el) => el.textContent)).toEqual(['Title', 'Column', 'Row']);
  });
  test('adds one more like it, beside it, which is the one that is edited then', async () => {
    const { last } = edit([
      { id: 'a', widget: 'orders', title: 'Mine', column: 1, row: 1, settings: { days: 3 } },
    ]);
    named('Edit Mine').click();
    await flush();
    all('button')
      .find((el) => el.textContent === 'Duplicate')
      ?.click();
    await flush();
    expect(cells()).toEqual(['a 1,1 3x3', 'orders 4,1 3x3']);
    expect(last()[1]).toMatchObject({ title: 'Mine', widget: 'orders', settings: { days: 3 } });
    expect(said()).toBe('Mine added');
    // The page draws it first
    await waitFor(() => document.activeElement?.closest('[data-widget]') === widget('orders'));
    await type('Title', 'Another');
    expect(last().map(({ title }) => title)).toEqual(['Mine', 'Another']);
  });
  test('shows controls of the app too', async () => {
    const { last } = edit([{ id: 'm', widget: 'map', settings: { zoom: 2 } }], {
      widgets: {
        map: {
          title: 'Map',
          editor: ({ settings, onChange }) =>
            jsx('button', {
              id: 'own',
              onClick: () => onChange({ ...settings, zoom: Number(settings['zoom']) + 1 }),
            }),
          draw: () => 'a map',
        },
      },
    });
    named('Edit Map').click();
    await flush();
    one('#own').click();
    await flush();
    expect(last()[0]?.settings).toEqual({ zoom: 3 });
  });
  test('keeps more than one value for the controls of the app', async () => {
    const drawn = mock((_now: WidgetDraw) => 'lines');
    const { last } = edit([{ id: 'a', widget: 'lines' }], {
      widgets: {
        lines: {
          title: 'Lines',
          data: { lines: ['one'] },
          editor: ({ id, settings, data, onChange }) =>
            jsx('div', {
              children: [
                jsx('button', {
                  id: 'both',
                  onClick: () => onChange({ ...settings, of: id }, { lines: ['one', 'two'], data }),
                }),
                jsx('button', { id: 'settings', onClick: () => onChange({ of: 'none' }) }),
              ],
            }),
          draw: drawn,
        },
      },
    });
    const at = (place: string) =>
      drawn.mock.calls.map(([now]) => now).findLast((now) => now.place === place);
    const first = { lines: ['one'] };
    expect(at('list')).toEqual({ title: 'Lines', place: 'list', settings: {}, data: first });
    expect(at('board')).toMatchObject({ id: 'a', data: first });
    named('Edit Lines').click();
    await flush();
    one('#both').click();
    await flush();
    const data = { lines: ['one', 'two'], data: first };
    expect(last()[0]).toMatchObject({ settings: { of: 'a' }, data });
    expect(at('board')).toMatchObject({ data });
    one('#settings').click();
    await flush();
    expect(last()[0]).toMatchObject({ settings: { of: 'none' }, data });
    // One more like it has the same
    all('button')
      .find((el) => el.textContent === 'Duplicate')
      ?.click();
    await flush();
    expect(last()[1]).toMatchObject({ id: 'lines', data });
  });
  test('gets the focus from a key and gives it back', async () => {
    edit();
    named('Edit Orders').focus();
    press(named('Edit Orders'), 'Enter');
    await flush(20);
    expect(document.activeElement).toBe(field('Title'));
    const [side] = panel();
    side?.querySelector<HTMLElement>('[aria-label="Close"]')?.click();
    await flush();
    expect(panel()).toHaveLength(0);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Edit Orders');
  });
  test('takes the widget away, as Delete does, and the focus goes on', async () => {
    const { last } = edit();
    named('Edit Orders').click();
    await flush();
    all('button')
      .find((el) => el.textContent === 'Remove from the dashboard')
      ?.click();
    await waitFor(() => document.activeElement === all('[aria-label="Edit Clock"]')[0]);
    expect(said()).toBe('Orders removed');
    press(named('Edit Clock'), 'Delete');
    await waitFor(() => document.activeElement === named('Shop'));
    expect(last()).toEqual([]);
  });
});
