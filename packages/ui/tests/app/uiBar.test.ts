/** The tools of a bar: buttons, a list of checkboxes, and a choice of one value. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';
import { jsx } from '../../../../tests/support/preact';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { ToolSelectProps } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
const { GridIcon } = await import('../../../icons/src/icons');

afterEach(clear);

const has = (...names: string[]): (string | null)[] =>
  names.map((name) => one('button, summary').getAttribute(name));
const nothing = (): void => undefined;

test('a tool is highlighted while what it opens is on, and pressed when it is a toggle', () => {
  draw(ui.Tool, { children: 'T' });
  expect(has('class', 'type')).toEqual(['najimu-tool', 'button']);
  draw(ui.Tool, { active: true, children: 'T' });
  expect(has('class')).toEqual(['najimu-tool is-active']);
  const button = { icon: jsx(GridIcon, {}), label: 'Grid', onClick: nothing };
  draw(ui.ToolButton, button);
  expect(has('aria-label', 'title', 'aria-pressed', 'disabled')).toEqual([
    'Grid',
    'Grid',
    null,
    null,
  ]);
  expect(all('.najimu-given.is-l svg')).toHaveLength(1);
  draw(ui.ToolButton, { ...button, pressed: false, disabled: true });
  expect(has('aria-pressed', 'disabled')).toEqual(['false', '']);
});

test('a list of checkboxes is a named group, highlighted while one is on', () => {
  const menu = (checked: boolean, disabled?: boolean): void => {
    draw(ui.ToolMenu, {
      icon: jsx(GridIcon, {}),
      label: 'States',
      items: [
        { id: 'hover', title: 'Hover', checked: false },
        { id: 'focus', title: 'Focus', checked },
      ],
      onToggle: nothing,
      ...(disabled === undefined ? {} : { disabled }),
    });
  };
  menu(false);
  expect(has('class', 'aria-disabled', 'aria-label')).toEqual(['najimu-tool', null, 'States']);
  expect(all('[role="group"][aria-label="States"] input')).toHaveLength(2);
  expect(all('summary .najimu-given.is-l svg')).toHaveLength(1);
  menu(true, true);
  expect(has('class', 'aria-disabled')).toEqual(['najimu-tool is-active', 'true']);
});

const ITEMS = [
  { value: 'light', title: 'Light' },
  { value: 'dark', title: 'Dark' },
];
const select = (more: Partial<ToolSelectProps> = {}): void => {
  draw(ui.ToolSelect, {
    label: 'Theme',
    items: ITEMS,
    value: undefined,
    onChange: nothing,
    ...more,
  });
};
const isOpen = (): boolean => document.querySelector('[role="listbox"]') !== null;

test('a choice says its label and value, and is highlighted when it can be reset', () => {
  const said = (): unknown[] => [
    one('button').textContent,
    ...has('aria-label', 'title', 'class', 'disabled'),
  ];
  select();
  expect(said()).toEqual(['Theme', 'Theme', 'Theme', 'najimu-select', null]);
  expect(has('aria-haspopup', 'aria-expanded')).toEqual(['listbox', 'false']);
  expect(all('button svg.is-s')).toHaveLength(1);
  select({ value: 'dark' });
  expect(said()).toEqual(['Dark', 'Theme: Dark', 'Theme: Dark', 'najimu-select', null]);
  const items = [{ value: '', title: 'Reset' }, ...ITEMS];
  select({ value: 'dark', items, labelled: true, title: 'Pick one', disabled: true });
  expect(said()).toEqual(['Theme: Dark', 'Theme: Dark', 'Pick one', 'najimu-select is-active', '']);
  select({ value: '', items });
  expect(said()).toEqual(['Theme', 'Theme', 'Theme', 'najimu-select', null]);
});

test('only the up and down arrows open the list, and the page does not get them', () => {
  select();
  const button = one('button');
  let reached = 0;
  const count = (): void => {
    reached += 1;
  };
  document.addEventListener('keydown', count);
  /** Whether the list is open after the key, and whether the browser may still use the key. */
  const press = (key: string, altKey = false): boolean[] => {
    const event = new KeyboardEvent('keydown', { key, altKey, bubbles: true, cancelable: true });
    const free = button.dispatchEvent(event);
    const open = isOpen();
    if (open) button.click(); // closes it again
    return [open, free];
  };
  expect(press('ArrowDown')).toEqual([true, false]);
  expect(press('ArrowUp')).toEqual([true, false]);
  expect(reached).toBe(0);
  expect(press('ArrowDown', true)).toEqual([false, true]);
  expect(press('Enter')).toEqual([false, true]); // the browser clicks
  expect(reached).toBe(2);
  expect(isOpen()).toBe(false);
  document.removeEventListener('keydown', count);
});

test('Home and End go to the ends of the list, a letter to the next that starts with it', () => {
  const items = [...ITEMS, { value: 'dim', title: 'Dim' }];
  const press = (key: string): string => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    return document.activeElement?.textContent ?? '';
  };
  select({ items, value: 'dark' });
  one('button').click();
  expect(['End', 'Home', 'd', 'd', 'd', 'x', 'ArrowDown'].map(press)).toEqual([
    'Dim',
    'Light',
    'Dark',
    'Dim',
    'Dark',
    'Dark',
    'Dim',
  ]);
  press('Escape');
  expect(isOpen()).toBe(false);
});
