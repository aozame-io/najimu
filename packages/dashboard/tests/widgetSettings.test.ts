/** The panel in which the user changes what a widget shows. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/dom';
import { press } from '../../../tests/dragPage';
import { all, clear, named, one } from '../../../tests/stage';

setupDom();
const { jsx } = await import('../../../tests/preact');
const { cells, contentOf, edit, field, panel, said, type } = await import('./widgetPage');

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
    await flush();
    expect([said(), document.activeElement?.getAttribute('aria-label')]).toEqual([
      'Orders removed',
      'Edit Clock',
    ]);
    press(named('Edit Clock'), 'Delete');
    await flush();
    expect(last()).toEqual([]);
    expect(document.activeElement).toBe(named('Shop'));
  });
});
