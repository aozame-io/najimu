/** What the components do in a document that lacks parts of a browser, once `setUpTestDom` has run. */
import { afterEach, expect, mock, test } from 'bun:test';

import { flush } from '../../../../tests/support/dom';

const ITEMS = [
  { id: 'a', title: 'Apple' },
  { id: 'b', title: 'Pear' },
];

/** The document is there before this is called: the modules look at it when they are imported. */
export async function testLackingDom(): Promise<void> {
  const { setUpTestDom } = await import('../../src/testing/index');
  setUpTestDom();
  const { jsx, render } = await import('../../../../tests/support/preact');
  const ui = await import('../../src/jsx/index');
  const draw = async (...children: ReturnType<typeof jsx>[]): Promise<void> => {
    render(jsx('div', { children }), document.body);
    await flush();
  };
  afterEach(() => render(null, document.body));

  const one = (selector: string): HTMLElement => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el === null) throw new Error(`no ${selector}`);
    return el;
  };
  const isShown = (selector: string): boolean =>
    getComputedStyle(one(selector)).display !== 'none' && one(selector).matches(':popover-open');
  const click = async (selector: string): Promise<void> => {
    const el = one(selector);
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    el.click();
    await flush();
  };
  const escape = async (): Promise<void> => {
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await flush();
  };

  test('a dialog that the app opens is a modal one, takes the focus and gives it back', async () => {
    const onClose = mock<() => void>();
    const show = (open: boolean) =>
      draw(
        jsx('button', { id: 'before', children: 'Before' }),
        jsx(ui.Dialog, {
          open,
          onClose,
          title: 'Hi',
          children: jsx('button', { id: 'in', children: 'In' }),
        }),
      );
    await show(false);
    one('#before').focus();
    await show(true);
    expect(document.querySelectorAll('dialog:modal')).toHaveLength(1);
    expect(document.activeElement?.id).toBe('in');
    await show(false);
    expect(document.querySelector('dialog:modal')).toBeNull();
    expect(document.activeElement?.id).toBe('before');
    // The app closed it, so it is not told
    expect(onClose).not.toHaveBeenCalled();
  });

  test('a button opens a dialog and closes it, and Escape does too', async () => {
    const onClose = mock<() => void>();
    await draw(
      jsx(ui.Button, { id: 'open', opens: 'ask', children: 'Open' }),
      jsx(ui.Button, { id: 'off', opens: 'ask', disabled: true, children: 'Off' }),
      jsx(ui.Dialog, {
        id: 'ask',
        title: 'Hi',
        onClose,
        children: jsx(ui.Button, { id: 'close', closes: 'ask', children: 'Close' }),
      }),
    );
    await click('#off');
    expect(one('#ask').matches('[open]')).toBe(false);
    await click('#open');
    expect(one('#ask').matches(':modal')).toBe(true);
    await click('#close');
    expect(one('#ask').matches('[open]')).toBe(false);
    await click('#open');
    await escape();
    expect(one('#ask').matches('[open]')).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('the list of a select opens, closes on Escape before its dialog does, and chooses', async () => {
    const onChange = mock<(id: string) => void>();
    await draw(
      jsx(ui.Dialog, {
        open: true,
        title: 'Hi',
        children: jsx(ui.RichSelect, { 'aria-label': 'Fruit', items: ITEMS, onChange }),
      }),
    );
    expect(one('[role="combobox"]').getAttribute('aria-expanded')).toBe('false');
    await click('[role="combobox"]');
    expect(isShown('[popover]')).toBe(true);
    await escape();
    expect(document.querySelector(':popover-open')).toBeNull();
    expect(one('dialog').matches(':modal')).toBe(true);
    await click('[role="combobox"]');
    await click('[role="option"]:last-child');
    expect(onChange.mock.calls).toEqual([['b']]);
  });

  test('a popover opens by its button, and closes by it or by a press elsewhere', async () => {
    await draw(
      jsx('p', { id: 'out', children: 'Out' }),
      jsx(ui.Popover, { label: 'More', title: 'More', children: 'In it' }),
    );
    const toggled: unknown[] = [];
    one('[popover]').addEventListener('toggle', (e) => {
      toggled.push(Reflect.get(e, 'newState'));
    });
    expect(getComputedStyle(one('[popover]')).display).toBe('none');
    await click('[commandfor]');
    expect(isShown('[popover]')).toBe(true);
    expect(one('[popover]').textContent).toContain('In it');
    await click('[popover]');
    expect(isShown('[popover]')).toBe(true);
    await click('[commandfor]');
    expect(isShown('[popover]')).toBe(false);
    await click('[commandfor]');
    await click('#out');
    expect(isShown('[popover]')).toBe(false);
    expect(toggled).toEqual(['open', 'closed', 'open', 'closed']);
  });

  test('it is there once, however often it is asked for', async () => {
    const styles = document.head.querySelectorAll('style').length;
    const showModal: unknown = Reflect.get(HTMLDialogElement.prototype, 'showModal');
    setUpTestDom();
    expect(document.head.querySelectorAll('style')).toHaveLength(styles);
    expect(Reflect.get(HTMLDialogElement.prototype, 'showModal') === showModal).toBe(true);
    await draw(jsx(ui.Popover, { label: 'More', title: 'More', children: 'In it' }));
    // Two listeners would open it and close it again
    await click('[commandfor]');
    expect(isShown('[popover]')).toBe(true);
  });
}
