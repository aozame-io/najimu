/** Undo and redo in a `WidgetDashboard`, and a long list of widgets. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../tests/support/dom';
import { press } from '../../../tests/support/dragPage';
import { all, clear, named, one } from '../../../tests/support/stage';
import type { DashboardWidget, WidgetPlace } from '../src/index';

setupDom();
const { cells, edit, FIRST, said, type } = await import('./widgetPage');
const { typedIn } = await import('../src/widgets/useUndo');

afterEach(clear);

const isOff = (name: string): boolean => named(name).getAttribute('aria-disabled') === 'true';
const click = async (name: string): Promise<void> => {
  named(name).click();
  await flush();
};
const keys = async (key: string, more: KeyboardEventInit = {}, on = 'Edit Orders') => {
  named(on).dispatchEvent(
    new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true, ...more }),
  );
  await flush();
};

describe('undo', () => {
  test('takes back one step after the other, and does them again', async () => {
    edit();
    const first = cells();
    expect([isOff('Undo'), isOff('Redo')]).toEqual([true, true]);
    press(named('Edit Orders'), 'ArrowDown');
    await waitFor(() => cells()[0] !== first[0]);
    const moved = cells();
    press(named('Edit Clock'), 'Delete');
    await flush();
    expect(cells()).toHaveLength(1);
    await click('Undo');
    expect(cells()).toEqual(moved);
    expect(said()).toBe('Undone');
    await click('Undo');
    expect(cells()).toEqual(first);
    expect([isOff('Undo'), isOff('Redo')]).toEqual([true, false]);
    // There is no more, and the button is still there to be pressed
    await click('Undo');
    expect(cells()).toEqual(first);
    await click('Redo');
    expect(cells()).toEqual(moved);
    // Something else ends what could be done again
    await click('Add Orders');
    expect(isOff('Redo')).toBe(true);
  });
  test('works with the keys, and leaves a text field alone', async () => {
    edit();
    const first = cells();
    press(named('Edit Orders'), 'ArrowDown');
    await waitFor(() => cells()[0] !== first[0]);
    const moved = cells();
    await keys('z');
    expect(cells()).toEqual(first);
    await keys('Z', { shiftKey: true });
    expect(cells()).toEqual(moved);
    await keys('z', { ctrlKey: false, metaKey: true });
    await keys('y');
    expect(cells()).toEqual(moved);
    await keys('z', { altKey: true });
    expect(cells()).toEqual(moved);
    await click('Edit Orders');
    one('[aria-label="Edit widget"] input').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
    );
    await flush();
    expect(cells()).toEqual(moved);
  });
  test('goes on with the keys when the widget that had the focus is gone', async () => {
    edit();
    await click('Add Clock');
    const added = one('[data-widget="clock"] [data-drag-handle]');
    added.focus();
    added.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }),
    );
    await flush(20);
    expect(cells()).toHaveLength(2);
    expect(document.activeElement).toBe(named('Shop'));
    await keys('z', { shiftKey: true }, 'Shop');
    expect(cells()).toHaveLength(3);
  });
  test('takes what is typed in one go as one step', async () => {
    const { last } = edit();
    await click('Edit Orders');
    await type('Title', 'M');
    await type('Title', 'Mi');
    await type('Note', 'x');
    await type('Note', 'xy');
    await click('Undo');
    expect(last()[0]).toMatchObject({ title: 'Mi' });
    expect(last()[0]?.settings?.['note']).toBeUndefined();
    await click('Undo');
    expect(last()[0]?.title).toBeUndefined();
    expect(isOff('Undo')).toBe(true);
  });
  test('knows what was typed from the places alone', () => {
    const [a, c] = FIRST;
    if (a === undefined || c === undefined) throw new Error('two widgets');
    const set = (next: Partial<WidgetPlace>) => typedIn(FIRST, [{ ...a, ...next }, c]);
    expect(set({ title: 'x' })).toBe('a title');
    expect(set({ settings: { note: 'x' } })).toBe('a settings note');
    expect(set({ data: { x: 1 } })).toBe('a data');
    // Its size is told with it the first time
    expect(set({ title: 'x', width: 3 })).toBe('a title');
    expect(set({ title: 'x', settings: { note: 'x' } })).toBeUndefined();
    expect(set({ title: 'x', row: 4 })).toBeUndefined();
    expect(set({})).toBeUndefined();
    expect(typedIn(FIRST, [a])).toBeUndefined();
  });
});

describe('a long list of widgets', () => {
  const many = (count: number): Record<string, DashboardWidget> =>
    Object.fromEntries(
      Array.from({ length: count }, (_, at) => [
        `w${String(at)}`,
        {
          title: at === 0 ? 'スマイル' : `Widget ${String(at)}`,
          ...(at < 3 && { group: 'Sales', description: 'money' }),
          draw: () => 'x',
        },
      ]),
    );
  const shown = () => all('[data-widget-list] li').length;
  const find = async (text: string): Promise<void> => {
    const input = one('input[type="search"]');
    if (!(input instanceof HTMLInputElement)) throw new Error('no search field');
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
  };
  test('has the ones of a group together, and nothing to search a short one', () => {
    edit([], { widgets: many(5) });
    expect(all('[data-widget-list] h3').map((el) => el.textContent)).toEqual(['Sales']);
    expect(all('[data-widget-list] ul').map((el) => el.children.length)).toEqual([3, 2]);
    expect(all('input[type="search"]')).toHaveLength(0);
  });
  test('can be searched by the title, the description and the group', async () => {
    edit([], { widgets: many(13) });
    expect(shown()).toBe(13);
    await find('すまいる');
    expect(shown()).toBe(1);
    await find('MONEY sales');
    expect(shown()).toBe(3);
    await find('nothing');
    expect(shown()).toBe(0);
    expect(all('[role="status"]').map((el) => el.textContent)).toContain(
      'No widget fits. Try another word.',
    );
    await find('');
    expect(shown()).toBe(13);
  });
});
