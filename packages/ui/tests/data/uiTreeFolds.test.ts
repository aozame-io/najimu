/** Headings of a tree that open and close, and the menu that its rows share. */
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

const row = (id: string): HTMLElement => one(`[data-item="${id}"]`);
const key = (el: Element, name: string): boolean =>
  !el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
const run = jsx('button', { type: 'button', children: 'Run' });
const ITEMS: TreeItem[] = [
  {
    id: 'forms',
    title: 'Forms',
    section: true,
    collapsible: true,
    actions: run,
    children: [
      { id: 'a', title: 'Button', children: [{ id: 'a1', title: 'Small' }] },
      { id: 'b', title: 'Field', label: jsx('b', { children: 'Fie' }), name: 'Field, new' },
    ],
  },
  { id: 'data', title: 'Data', section: true, collapsible: true, children: [] },
];
const show = (more: Partial<TreeProps> = {}) => {
  const told = { onSelect: mock<(id: string) => void>(), onExpand: mock() };
  const expanded = ['forms', 'a'];
  draw(ui.Tree<TreeItem>, { label: 'Parts', items: ITEMS, expanded, ...told, ...more });
  return told;
};

describe('a heading that folds', () => {
  test('is a row that opens and closes, and is never chosen', () => {
    const { onSelect, onExpand } = show();
    row('forms').click();
    row('forms').focus();
    key(row('forms'), 'Enter');
    key(row('forms'), 'ArrowLeft');
    expect(onExpand.mock.calls).toEqual([
      [['a'], 'forms'],
      [['a'], 'forms'],
      [['a'], 'forms'],
    ]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(row('forms').hasAttribute('aria-selected')).toBe(false);
    expect(row('forms').getAttribute('aria-expanded')).toBe('true');
    expect(row('data').getAttribute('aria-expanded')).toBe('false');
  });
  test('has what is in it one level deeper, but not indented', () => {
    show();
    const places = all('[role="treeitem"]').map((el) => [
      el.dataset['item'],
      el.getAttribute('aria-level'),
      /\d/u.exec(el.querySelector('span')?.getAttribute('style') ?? '')?.[0],
    ]);
    expect(places).toEqual([
      ['forms', '1', '0'],
      ['a', '2', '0'],
      ['a1', '3', '1'],
      ['b', '2', '0'],
      ['data', '1', '0'],
    ]);
  });
  test('is reached by the arrows, and has buttons', () => {
    show();
    row('b').focus();
    key(row('b'), 'ArrowDown');
    expect(document.activeElement).toBe(row('data'));
    expect(row('forms').querySelector('[data-actions] button')?.textContent).toBe('Run');
  });
  test('stays as it is without onExpand', () => {
    show({ onExpand: undefined });
    row('forms').click();
    expect(row('forms').getAttribute('aria-expanded')).toBe('true');
  });
});

test('a row shows its label, is called by its name, and is found by the letters of its title', () => {
  show();
  expect([row('b').textContent, row('b').getAttribute('aria-label')]).toEqual([
    'Fie',
    'Field, new',
  ]);
  row('data').focus();
  key(row('data'), 'b');
  expect(document.activeElement).toBe(row('a'));
});

describe('the menu of a row', () => {
  const onRun = mock<(id: string) => void>();
  const menu = mock(({ id }: TreeItem) =>
    jsx(ui.MenuItem, { title: `Rename ${id}`, onClick: () => onRun(id) }),
  );
  const button = (id: string): HTMLElement => one(`[data-item="${id}"] [data-menu]`);
  beforeEach(() => {
    menu.mockClear();
    onRun.mockClear();
  });

  test('is made when it opens, one for all rows, and says what it is for', async () => {
    const { onSelect } = show({ menu });
    expect(menu).not.toHaveBeenCalled();
    expect(row('a').getAttribute('aria-labelledby')).not.toBeNull();
    button('a').click();
    await flush(60);
    expect(menu.mock.calls.every(([item]) => item.id === 'a')).toBe(true);
    expect(one('[role="menu"]').getAttribute('aria-label')).toBe('Actions for Button');
    expect([open.size, button('a').getAttribute('aria-expanded')]).toEqual([1, 'true']);
    expect(document.activeElement?.textContent).toBe('Rename a');
    button('forms').click();
    await flush(60);
    expect(all('[role="menuitem"]').map((el) => el.textContent)).toEqual(['Rename forms']);
    expect(button('a').getAttribute('aria-expanded')).toBe('false');
    expect(onSelect).not.toHaveBeenCalled();
  });
  test('runs the action, closes, and gives the focus back to its button', async () => {
    show({ menu });
    button('a').click();
    await flush(60);
    one('[role="menuitem"]').click();
    expect(onRun.mock.calls).toEqual([['a']]);
    expect(document.activeElement).toBe(button('a'));
    await flush(60);
    expect([open.size, all('[role="menu"]').length]).toEqual([0, 0]);
  });
  test('closes with the button and with Escape', async () => {
    show({ menu });
    button('a').click();
    await flush(60);
    button('a').click();
    await flush(60);
    expect(all('[role="menu"]')).toEqual([]);
    button('a').click();
    await flush(60);
    key(one('[role="menuitem"]'), 'Escape');
    await flush(60);
    expect(all('[role="menu"]')).toEqual([]);
    expect(document.activeElement).toBe(button('a'));
  });
  test('goes away with its row, and an item can be without one', async () => {
    show({ menu });
    button('b').click();
    await flush(60);
    show({ menu, items: [{ id: 'data', title: 'Data', menu: false }] });
    await flush(60);
    expect(all('[role="menu"], [data-menu]')).toEqual([]);
  });
});

describe('Enter and Space on a row with rows in it', () => {
  const lists = [{ id: 'a', title: 'A', children: [{ id: 'a1', title: 'A1' }] }];
  test('choose it and open it, as a press does', () => {
    const { onSelect, onExpand } = show({ items: lists, expanded: [] });
    row('a').focus();
    key(row('a'), 'Enter');
    key(row('a'), ' ');
    row('a').click();
    expect(onSelect.mock.calls).toEqual([['a'], ['a'], ['a']]);
    expect(onExpand.mock.calls).toEqual([
      [['a'], 'a'],
      [['a'], 'a'],
      [['a'], 'a'],
    ]);
  });
  test('only go to the page of a row with a link', () => {
    const items = [{ id: 'a', title: 'A', href: '#a', children: [] }];
    const { onSelect, onExpand } = show({ items, expanded: [] });
    key(row('a'), 'Enter');
    expect([onSelect.mock.calls, onExpand.mock.calls]).toEqual([[], []]);
  });
});
