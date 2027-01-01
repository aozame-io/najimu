/** The panel above the menu of a row of a tree, and a menu that the app opens. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { open, standInForPopovers } from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { TreeItem, TreeProps } from '../../src/jsx/index';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

beforeEach(standInForPopovers);
afterEach(clear);

const ITEMS: TreeItem[] = [
  { id: 'a', title: 'Button' },
  { id: 'b', title: 'Field', menu: false },
  { id: 'c', title: 'Table' },
];
const row = (id: string): HTMLElement => one(`[data-item="${id}"]`);
const button = (id: string): HTMLElement => one(`[data-item="${id}"] [data-menu]`);
const press = (name: string): boolean =>
  (document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
  );
const focused = (): string | null | undefined => document.activeElement?.textContent;
const onMenuToggle = mock<(id: string | undefined) => void>();
beforeEach(() => onMenuToggle.mockClear());

const menu = ({ id }: TreeItem) => jsx(ui.MenuItem, { title: `Rename ${id}` });
const panel = mock(({ id }: TreeItem, close: () => void) => [
  jsx('button', { type: 'button', onClick: close, children: `Run ${id}` }),
  jsx('input', { 'aria-label': 'Times' }),
]);
const show = async (more: Partial<TreeProps> = {}): Promise<void> => {
  const props = { label: 'Parts', items: ITEMS, expanded: [], menu, onMenuToggle, ...more };
  draw(ui.Tree<TreeItem>, props);
  // Two effects, one after the other
  await flush(150);
};

describe('the panel of a row', () => {
  test('is a dialog with the menu in it, and is made when it opens', async () => {
    panel.mockClear();
    await show({ panel });
    expect(panel).not.toHaveBeenCalled();
    expect(button('a').getAttribute('aria-haspopup')).toBe('dialog');
    button('a').click();
    await flush(60);
    const dialog = one('[role="dialog"]');
    expect(dialog.getAttribute('aria-label')).toBe('Actions for Button');
    expect(dialog.querySelectorAll('[role="menu"] > [role="menuitem"]')).toHaveLength(1);
    expect(dialog.querySelector('[role="menu"] input')).toBeNull();
    expect(focused()).toBe('Run a');
  });
  test('is gone through with the arrows, but for those in a field, and with Tab', async () => {
    await show({ panel });
    button('a').click();
    await flush(60);
    press('ArrowDown');
    expect(focused()).toBe('Rename a');
    press('ArrowDown');
    expect(focused()).toBe('Run a');
    one('input').focus();
    expect(press('ArrowDown')).toBe(true);
    expect(press('r')).toBe(true);
    expect(press('Tab')).toBe(true);
    expect(document.activeElement).toBe(one('input'));
    expect(open.size).toBe(1);
  });
  test('closes from in it, and where the focus goes on', async () => {
    await show({ panel });
    button('a').click();
    await flush(60);
    one('[role="dialog"] button').click();
    await flush(60);
    expect([all('[role="dialog"]').length, document.activeElement]).toEqual([0, button('a')]);
    button('a').click();
    await flush(60);
    row('c').focus();
    await flush(60);
    expect([all('[role="dialog"]').length, document.activeElement]).toEqual([0, row('c')]);
  });
  test('closes with Escape when its button is off now and let go of the focus', async () => {
    await show({ panel });
    button('a').click();
    await flush(60);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    await flush(60);
    expect(open.size).toBe(1);
    press('Escape');
    await flush(60);
    expect([open.size, document.activeElement]).toEqual([0, button('a')]);
  });
  test('can be there without a menu', async () => {
    await show({ panel, menu: undefined });
    button('a').click();
    await flush(60);
    expect(all('[role="dialog"]')).toHaveLength(1);
    expect(all('[role="menu"]')).toEqual([]);
  });
});

describe('menuOpen', () => {
  test('opens the menu of a row, closes it, and gives the focus back to where it was', async () => {
    await show();
    row('c').focus();
    await show({ menuOpen: 'a' });
    expect(focused()).toBe('Rename a');
    await show({ menuOpen: undefined });
    expect([all('[role="menu"]').length, document.activeElement]).toEqual([0, row('c')]);
    expect(onMenuToggle).not.toHaveBeenCalled();
  });
  test('is told what the user does, and can open the same one again', async () => {
    await show();
    button('a').click();
    await show({ menuOpen: 'a' });
    expect(onMenuToggle.mock.calls).toEqual([['a']]);
    press('Escape');
    await flush(60);
    expect(onMenuToggle.mock.calls).toEqual([['a'], [undefined]]);
    await show();
    await show({ menuOpen: 'a' });
    expect(all('[role="menu"]')).toHaveLength(1);
  });
  test('stays open when the app hears late that the one before was closed', async () => {
    await show({ menuOpen: 'a' });
    press('Escape');
    await flush(60);
    button('c').click();
    await show({ menuOpen: undefined });
    expect(focused()).toBe('Rename c');
    await show({ menuOpen: 'c' });
    await show({ menuOpen: undefined });
    expect(all('[role="menu"]')).toEqual([]);
  });
  test('true is the row with the focus, or else the chosen one', async () => {
    await show({ selected: 'c' });
    await show({ selected: 'c', menuOpen: true });
    expect(focused()).toBe('Rename c');
    press('Escape');
    await flush(60);
    // Not opened again while the app still says so
    expect(all('[role="menu"]')).toEqual([]);
    await show({ selected: 'c' });
    row('a').focus();
    await show({ selected: 'c', menuOpen: true });
    expect(focused()).toBe('Rename a');
  });
  test('does nothing for a row without a menu, or one that is not there', async () => {
    await show({ menuOpen: 'b' });
    await show({ menuOpen: 'z' });
    expect(all('[role="menu"]')).toEqual([]);
    await show({ menuOpen: 'a' });
    expect(focused()).toBe('Rename a');
  });
  test('draws a row first that is far from what is in sight', async () => {
    const items = Array.from({ length: 300 }, (_, i) => ({
      id: `n${String(i)}`,
      title: `N${String(i)}`,
    }));
    await show({ items, wholeUpTo: 50 });
    await show({ items, wholeUpTo: 50, menuOpen: 'n290' });
    await flush(60);
    expect(focused()).toBe('Rename n290');
  });
});
