/** What shows over the page: where it goes, when it shows, and what takes it away. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');
const { SettingsIcon } = await import('../../../icons/src/icons');
const { placeFor } = await import('../../src/jsx/overlays/popup');

// happy-dom has no popovers: this is what the components use of them
const open = new Set<Element>();
beforeEach(() => {
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      open.add(this);
    },
    hidePopover(this: HTMLElement) {
      open.delete(this);
    },
  });
});

afterEach(() => {
  render(null, document.body);
  open.clear();
});

const draw = (view: ComponentChildren): void => render(view, document.body);
const fire = (el: EventTarget | null, event: Event): boolean => el?.dispatchEvent(event) ?? false;

describe('the place of a popup', () => {
  const window = { width: 300, height: 200 };
  const popup = { width: 100, height: 50 };
  const at = (left: number, top: number) => ({
    left,
    top,
    width: 40,
    right: left + 40,
    bottom: top + 20,
  });
  test('beside its button, on the other side when there is no room', () => {
    const below = { side: 'below', align: 'start' } as const;
    expect(placeFor(at(100, 20), popup, below, window)).toEqual({ left: 100, top: 46 });
    expect(placeFor(at(100, 170), popup, below, window)).toEqual({ left: 100, top: 114 });
    const above = { side: 'above', align: 'center' } as const;
    expect(placeFor(at(100, 100), popup, above, window)).toEqual({ left: 70, top: 44 });
    expect(placeFor(at(100, 20), popup, above, window)).toEqual({ left: 70, top: 46 });
  });
  test('never out of the window', () => {
    const end = { side: 'below', align: 'end' } as const;
    expect(placeFor(at(0, 0), popup, end, window).left).toBe(6);
    const start = { side: 'below', align: 'start' } as const;
    expect(placeFor(at(260, 0), popup, start, window).left).toBe(194);
    const above = { side: 'above', align: 'start' } as const;
    // Fits neither above nor below: over its button, 6 px from the edge
    const tall = { width: 100, height: 150 };
    expect(placeFor(at(0, 90), tall, start, window).top).toBe(44);
    expect(placeFor(at(0, 90), tall, above, window).top).toBe(6);
    // Taller than the window: it starts in sight
    expect(placeFor(at(0, 100), { width: 100, height: 500 }, start, window).top).toBe(6);
  });
});

describe('a tooltip', () => {
  const tooltip = async (): Promise<{ anchor: HTMLElement; button: HTMLElement }> => {
    draw(
      jsx(ui.Tooltip, {
        text: 'More',
        children: (control) => jsx(ui.Button, { ...control, children: 'Save' }),
      }),
    );
    await flush(60);
    const button = document.querySelector('button');
    const anchor = button?.parentElement;
    if (button === null || !(anchor instanceof HTMLElement)) throw new Error('nothing was drawn');
    return { anchor, button };
  };

  test('describes the control, and shows for the focus until Escape', async () => {
    const { anchor, button } = await tooltip();
    // happy-dom does not know :focus-visible
    let isKeyboard = false;
    Object.assign(anchor, {
      querySelector: () => (isKeyboard ? button : null),
    });
    const tip = document.querySelector('[role="tooltip"]');
    expect(button.getAttribute('aria-describedby')).toBe(tip?.id ?? '');
    button.focus();
    expect(open.size).toBe(0);
    button.blur();
    isKeyboard = true;
    button.focus();
    expect([...open].map((el) => el.id)).toEqual([tip?.id ?? '']);
    const key = (name: string): boolean =>
      fire(button, new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    expect([key('a'), open.size]).toEqual([true, 1]);
    expect([key('Escape'), open.size]).toEqual([false, 0]);
    expect(key('Escape')).toBe(true);
  });

  test('waits for the pointer to stay, and for it to be gone', async () => {
    const { anchor } = await tooltip();
    fire(anchor, new Event('pointerenter'));
    fire(anchor, new Event('pointerleave'));
    await flush(450);
    expect(open.size).toBe(0);
    fire(anchor, new Event('pointerenter'));
    await flush(450);
    expect(open.size).toBe(1);
    fire(anchor, new Event('pointerleave'));
    await flush(200);
    expect(open.size).toBe(0);
  });

  test('goes with its control', async () => {
    const { button } = await tooltip();
    button.focus();
    render(null, document.body);
    await flush(60);
    expect(fire(document, new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))).toBe(
      true,
    );
  });
});

test('a popover is opened by the browser, and named', async () => {
  draw([
    jsx(ui.Popover, { label: 'Size…', title: 'Size', children: 'x' }),
    jsx(ui.Popover, { label: 'More', icon: jsx(SettingsIcon, {}), title: 'More', children: 'y' }),
  ]);
  await flush(60);
  const buttons = [...document.querySelectorAll('button')];
  const panels = [...document.querySelectorAll('[role="dialog"]')];
  expect(buttons.map((el) => el.getAttribute('commandfor'))).toEqual(panels.map((el) => el.id));
  expect(panels.map((el) => el.getAttribute('aria-label'))).toEqual(['Size', 'More']);
  const [panel] = panels;
  if (!(panel instanceof HTMLElement)) throw new Error('no panel');
  const isOpen = { now: true };
  Object.assign(panel, { matches: () => isOpen.now });
  fire(panel, new Event('toggle'));
  expect(panel.style.top).toBe('6px');
  isOpen.now = false;
  panel.style.top = '';
  fire(panel, new Event('toggle'));
  dispatchEvent(new Event('resize'));
  expect(panel.style.top).toBe('');
  isOpen.now = true;
  fire(panel, new Event('toggle'));
  render(null, document.body);
  await flush(60);
  panel.style.top = '1px';
  dispatchEvent(new Event('resize'));
  expect(panel.style.top).toBe('1px');
});

test('a drawer and a question are dialogs, and each button says what it does', () => {
  let done = 0;
  draw([
    jsx(ui.Drawer, { id: 'd', title: 'Pages', side: 'start', closeLabel: 'Close', children: 'x' }),
    jsx(ui.ConfirmDialog, {
      id: 'c',
      title: 'Delete it?',
      description: 'For good.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Delete',
      onConfirm: () => {
        done += 1;
      },
    }),
  ]);
  const buttons = [...document.querySelectorAll('button')];
  expect(buttons.map((el) => el.getAttribute('commandfor'))).toEqual(['d', 'c', null]);
  expect(document.querySelector('#c')?.getAttribute('role')).toBe('alertdialog');
  buttons.at(-1)?.click();
  expect(done).toBe(1);
});

describe('a Popover that the app opens', () => {
  const panel = (): HTMLElement | null => document.querySelector('[role="dialog"]');
  /** happy-dom does not know `:popover-open`. */
  beforeEach(() => {
    Object.assign(HTMLElement.prototype, {
      matches(this: HTMLElement, selector: string) {
        return selector === ':popover-open'
          ? open.has(this)
          : Element.prototype.matches.call(this, selector);
      },
    });
  });
  afterEach(() => void Reflect.deleteProperty(HTMLElement.prototype, 'matches'));
  const says = async (isOpen: boolean): Promise<void> => {
    const el = panel();
    if (el === null) return;
    if (isOpen) open.add(el);
    else open.delete(el);
    fire(el, new Event('toggle'));
    await flush(60);
  };

  test('is told what the user does, and not what it did', async () => {
    const told: boolean[] = [];
    const show = async (isOpen?: boolean): Promise<void> => {
      const onOpenChange = (now: boolean): void => void told.push(now);
      const props = { label: 'Size…', title: 'Size', open: isOpen, onOpenChange };
      draw(jsx(ui.Popover, { ...props, children: () => jsx('button', { children: 'Done' }) }));
      await flush(60);
    };
    await show(false);
    expect(panel()?.textContent).toBe('');
    await show(true);
    await says(true);
    expect([open.size, document.activeElement?.textContent, told]).toEqual([1, 'Done', []]);
    await says(false);
    expect(told).toEqual([false]);
    await show(false);
    await show(true);
    await show(false);
    expect([open.size, told]).toEqual([0, [false]]);
    // What was made stays
    expect(panel()?.textContent).toBe('Done');
  });

  test('closes when a frame beside it takes the focus, and not for another window', async () => {
    draw([
      jsx(ui.Popover, { label: 'Size…', title: 'Size', children: 'x' }),
      jsx('iframe', { title: 'Preview' }),
    ]);
    await flush(60);
    await says(true);
    fire(globalThis, new Event('blur'));
    await flush(60);
    expect(open.size).toBe(1);
    const frame = document.querySelector('iframe');
    Object.defineProperty(document, 'activeElement', { configurable: true, get: () => frame });
    fire(globalThis, new Event('blur'));
    await flush(60);
    Reflect.deleteProperty(document, 'activeElement');
    expect(open.size).toBe(0);
  });
});
