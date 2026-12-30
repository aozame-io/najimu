/** What an item of a tree may have besides its title: a link, a mark, buttons, and headings over the rows. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { togglePopover } from '../../../../tests/support/popovers';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { TreeItem, TreeProps } from '../../src/jsx/index';
import { shownItems } from '../../src/jsx/tree/treeNav';
import { createTreeRows, isGap, type Part } from '../../src/jsx/tree/treeRows';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

afterEach(clear);

const row = (id: string): HTMLElement => one(`[data-item="${id}"]`);
const key = (el: Element, name: string, more: KeyboardEventInit = {}): boolean =>
  !el.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }),
  );
const show = (items: readonly TreeItem[], more: Partial<TreeProps> = {}) => {
  const told = { onSelect: mock<(id: string) => void>(), onExpand: mock() };
  draw(ui.Tree<TreeItem>, { label: 'Parts', items, expanded: ['a'], ...told, ...more });
  return told;
};
const words = (ids: string | null): string =>
  (ids ?? '')
    .split(' ')
    .map((id) => document.querySelector(`[id="${id}"]`)?.textContent ?? 'missing')
    .join(' ');

describe('a link', () => {
  const items: TreeItem[] = [
    { id: 'a', title: 'Button', href: '#button', children: [{ id: 'b', title: 'Small' }] },
    // oxlint-disable-next-line no-script-url -- an address that must not come through
    { id: 'c', title: 'Bad', href: 'javascript:alert(1)' },
  ];
  test('goes there by a press and with Enter, and the arrow still opens', () => {
    const { onSelect, onExpand } = show(items);
    const link = row('a').querySelector('a');
    const pressed = mock<(isNewTab: boolean) => void>();
    link?.addEventListener('click', (e) => pressed(e.ctrlKey));
    expect([link?.getAttribute('href'), link?.tabIndex]).toEqual(['#button', -1]);
    link?.click();
    row('a').focus();
    key(row('a'), 'Enter', { ctrlKey: true });
    expect(pressed.mock.calls).toEqual([[false], [true]]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onExpand).not.toHaveBeenCalled();
    row('a').querySelector<HTMLElement>('[data-arrow]')?.click();
    expect(onExpand).toHaveBeenCalledTimes(1);
  });
  test('with an address that runs a script goes nowhere', () => {
    show(items);
    expect(row('c').querySelector('a')?.getAttribute('href') ?? '').not.toContain('javascript');
  });
});

describe('buttons', () => {
  const onRun = mock<() => void>();
  const button = jsx('button', { type: 'button', onClick: onRun, children: 'Run' });
  const items: TreeItem[] = [
    { id: 'a', title: 'Button', mark: 'failed', actions: button },
    { id: 'b c', title: 'Other', actions: button },
  ];
  test('do their own work: a press or a key there is not one on the row', () => {
    const { onSelect } = show(items);
    const own = row('a').querySelector('button');
    if (own === null) throw new Error('no button');
    own.click();
    own.focus();
    expect(['Enter', 'ArrowDown', 'o'].map((name) => key(own, name))).toEqual([
      false,
      false,
      false,
    ]);
    expect(document.activeElement).toBe(own);
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
  test('are not what Enter on the row presses', () => {
    onRun.mockClear();
    const { onSelect } = show(items);
    row('a').focus();
    key(row('a'), 'Enter');
    expect(onSelect.mock.calls).toEqual([['a']]);
    expect(onRun).not.toHaveBeenCalled();
  });
  test('are hidden but for one row from the Tab key on, until the pointer moves', async () => {
    show(items);
    await flush(60);
    const isByKeys = (): boolean => one('[role="tree"]').matches('[data-keys]');
    key(document.body, 'ArrowDown');
    expect(isByKeys()).toBe(false);
    key(document.body, 'Tab');
    expect(isByKeys()).toBe(true);
    document.dispatchEvent(new Event('pointermove'));
    expect(isByKeys()).toBe(false);
  });
  test('are not in the name of the row, and the mark is', () => {
    show(items);
    expect(words(row('a').getAttribute('aria-labelledby'))).toBe('Button failed');
    expect(words(row('b c').getAttribute('aria-labelledby'))).toBe('Other');
  });
  test('and links are left out where one row is chosen, with the marks still there', async () => {
    const chosen: TreeItem[] = [{ ...items[0], id: 'a', title: 'Button', href: '#button' }];
    draw(ui.TreeSelect, { 'aria-label': 'Part', items: chosen, onChange: mock() } as never);
    await togglePopover(one('[popover]'));
    expect(row('a').querySelector('a, button')).toBeNull();
    expect(row('a').textContent).toBe('Button failed');
  });
});

describe('headings', () => {
  const items: TreeItem[] = [
    { id: 'top', title: 'Overview' },
    {
      id: 'forms',
      title: 'Forms',
      section: true,
      children: [
        { id: 'a', title: 'Button', children: [{ id: 'a1', title: 'Small' }] },
        { id: 'b', title: 'Field' },
      ],
    },
    { id: 'data', title: 'Data', section: true, children: [{ id: 'c', title: 'Table' }] },
    { id: 'end', title: 'Rest' },
  ];
  test('name the group of their rows, which are as deep as the others and count for themselves', () => {
    show(items);
    expect(all('[role="group"]').map((el) => words(el.getAttribute('aria-labelledby')))).toEqual([
      'Forms',
      'Data',
    ]);
    const places = all('[role="treeitem"]').map((el) =>
      ['data-item', 'aria-level', 'aria-posinset', 'aria-setsize']
        .map((name) => el.getAttribute(name))
        .join(' '),
    );
    expect(places).toEqual(['top 1 1 2', 'a 1 1 2', 'a1 2 1 1', 'b 1 2 2', 'c 1 1 1', 'end 1 2 2']);
  });
  test('are passed by the keys, and a press on one does nothing', () => {
    const { onSelect } = show(items);
    row('top').focus();
    key(row('top'), 'ArrowDown');
    expect(document.activeElement).toBe(row('a'));
    row('b').focus();
    key(row('b'), 'f');
    expect(document.activeElement).toBe(row('b'));
    one('[role="group"]').previousElementSibling?.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(onSelect).not.toHaveBeenCalled();
  });

  type View = string | { in: string; parts: Part<View>[] };
  test('far out of sight join the gap, which knows how many there were', () => {
    const many: TreeItem[] = Array.from({ length: 300 }, (_, s) => ({
      id: `s${String(s)}`,
      title: 'Section',
      section: true,
      children: Array.from({ length: 10 }, (__, i) => ({
        id: `s${String(s)}/${String(i)}`,
        title: 'Row',
      })),
    }));
    const rows = createTreeRows<TreeItem, View>();
    const shown = rows.shown(many, []);
    const drawn = () =>
      rows.draw(shown, {
        selected: undefined,
        at: 's0/0',
        seen: [{ list: shown.list, range: [1500, 1510] }],
        all: false,
        by: undefined,
        row: ({ id }) => id,
        group: (id, parts) => ({ in: id, parts }),
        section: ({ id }, parts) => ({ in: id, parts }),
      }).parts;
    const parts = drawn();
    expect(parts.map((part) => (isGap(part) ? part : typeof part === 'object' && part.in))).toEqual(
      [
        's0',
        { gap: 1480, from: 10, heads: 148 },
        's149',
        's150',
        's151',
        { gap: 1480, from: 1520, heads: 148 },
      ],
    );
    expect(drawn()[0]).toBe(parts[0] ?? '');
  });

  test('a section without rows does not show, and its title may change', () => {
    expect(shownItems([{ id: 's', title: 'None', section: true }], new Set())).toEqual([]);
    show(items);
    const louder = (item: TreeItem): TreeItem => ({ ...item, title: `${item.title}!` });
    show(items.map(louder));
    expect(words(one('[role="group"]').getAttribute('aria-labelledby'))).toBe('Forms!');
  });
});
