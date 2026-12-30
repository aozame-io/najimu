/** What a `Menu` does for the app: opened by it, drawn late, closed by a check mark, words above it. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

afterEach(clear);

const item = (title: string, more: object = {}) => jsx(ui.MenuItem, { title, ...more });
const show = async (props: object, children: unknown = [item('Copy'), item('Rename')]) => {
  draw(ui.Menu, { label: 'Actions', children, ...props } as never);
  await flush(60);
};
const details = (): HTMLDetailsElement => one('details') as HTMLDetailsElement;
const items = (): (string | null)[] => all('[role^="menuitem"]').map((el) => el.textContent);
const focused = (): string | null | undefined => document.activeElement?.textContent;
const key = (name: string): void => {
  document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
  );
};

describe('opened by the app', () => {
  test('the focus goes in and comes back, and only what the user does is told', async () => {
    const onOpenChange = mock<(open: boolean) => void>();
    await show({ open: false, onOpenChange });
    await show({ open: true, onOpenChange });
    expect([details().open, focused()]).toEqual([true, 'Copy']);
    await show({ open: false, onOpenChange });
    expect([details().open, focused()]).toEqual([false, 'Actions']);
    expect(onOpenChange).not.toHaveBeenCalled();
    await show({ open: true, onOpenChange });
    key('Escape');
    await flush(60);
    expect(details().open).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  test('without `open` the button does it, and tells', async () => {
    const onOpenChange = mock<(open: boolean) => void>();
    await show({ onOpenChange });
    details().open = true;
    await flush(60);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });
});

describe('items from a function', () => {
  test.each(['focus', 'pointerdown'])('come with the %s of the button, once', async (type) => {
    const children = mock(() => [item('Copy')]);
    await show({}, children);
    expect(children).not.toHaveBeenCalled();
    one('summary').dispatchEvent(new Event(type));
    await flush(60);
    expect(items()).toEqual(['Copy']);
  });

  test('come with `open`, and the focus goes to the first', async () => {
    const children = (): unknown => [item('Copy'), item('Rename')];
    await show({ open: false }, children);
    expect(items()).toEqual([]);
    await show({ open: true }, children);
    expect(focused()).toBe('Copy');
  });

  test('come also when it opens without the focus or a pointer', async () => {
    await show({}, () => [item('Copy')]);
    details().open = true;
    await flush(60);
    expect(items()).toEqual(['Copy']);
  });

  test('the first key on the button finds them', async () => {
    await show({}, () => [item('Copy')]);
    one('summary').focus();
    await flush(60);
    key('ArrowDown');
    expect([details().open, focused()]).toEqual([true, 'Copy']);
  });
});

test('an item with `checked` leaves it open, and with `closesMenu` closes it', async () => {
  await show({}, [
    item('Starred', { checked: false }),
    item('By name', { checked: true, closesMenu: true }),
  ]);
  details().open = true;
  const [starred, byName] = all('[role="menuitemcheckbox"]');
  starred?.click();
  expect(details().open).toBe(true);
  byName?.click();
  expect(details().open).toBe(false);
});

test('an action that moves the focus on keeps it there, and any other gives it to the button', async () => {
  const field = document.createElement('input');
  document.body.append(field);
  await show({}, [item('Rename', { onClick: () => field.focus() }), item('Copy')]);
  const press = (title: string): void => {
    details().open = true;
    const button = all('[role="menuitem"]').find((el) => el.textContent === title);
    button?.focus();
    button?.click();
  };
  press('Rename');
  expect([details().open, document.activeElement === field]).toEqual([false, true]);
  press('Copy');
  expect([details().open, focused()]).toEqual([false, 'Actions']);
  field.remove();
});

test('a press in a frame, which the page only sees as the window losing the focus, closes it', async () => {
  await show({});
  details().open = true;
  dispatchEvent(new Event('blur'));
  expect(details().open).toBe(false);
});

test('the words above are not in the menu, and describe it', async () => {
  await show({ header: '3 of 4 passed' });
  const menu = one('[role="menu"]');
  expect(menu.textContent).toBe('CopyRename');
  const words = document.querySelector(`[id="${menu.getAttribute('aria-describedby') ?? ''}"]`);
  expect(words?.textContent).toBe('3 of 4 passed');
  one('summary').focus();
  key('ArrowDown');
  expect(focused()).toBe('Copy');
});
