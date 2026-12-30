/** A menu in a menu: where it opens, and how the pointer and the keys go in and come back. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { open, standInForPopovers } from '../../../../tests/support/chooseLists';
import { flush, setupDom, waitFor } from '../../../../tests/support/dom';
import { clear, draw, one } from '../../../../tests/support/stage';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');
const { placeBeside } = await import('../../src/jsx/overlays/subMenuAt');

// Here the parts also ask whether one is open, and hear that it closed
beforeEach(() => {
  // oxlint-disable-next-line typescript/unbound-method -- called with its element below
  const { matches } = Element.prototype;
  standInForPopovers();
  // oxlint-disable-next-line typescript/unbound-method -- same
  const { hidePopover } = HTMLElement.prototype;
  Object.assign(HTMLElement.prototype, {
    matches(this: HTMLElement, selector: string) {
      return selector === ':popover-open' ? open.has(this) : matches.call(this, selector);
    },
    hidePopover(this: HTMLElement) {
      hidePopover.call(this);
      this.dispatchEvent(new Event('toggle'));
    },
  });
});
afterEach(() => {
  clear();
  Reflect.deleteProperty(HTMLElement.prototype, 'matches');
});

describe('the place of the items', () => {
  const window = { width: 600, height: 400 };
  const popup = { width: 100, height: 80 };
  const menuAt = (left: number, top = 50) => ({
    menu: { left, right: left + 200, top: 20, bottom: 220 },
    item: { left: left + 7, right: left + 193, top, bottom: top + 36 },
  });
  test('is beside the menu, with the first one at the height of the item', () => {
    expect(placeBeside(menuAt(10), popup, window, false)).toEqual({ left: 210, top: 43 });
    expect(placeBeside(menuAt(200), popup, window, true)).toEqual({ left: 100, top: 43 });
  });
  test('is the other side where the first has no room, and inside of the window', () => {
    expect(placeBeside(menuAt(390), popup, window, false).left).toBe(290);
    expect(placeBeside(menuAt(10), popup, window, true).left).toBe(210);
    expect(placeBeside(menuAt(10, 380), popup, window, false).top).toBe(314);
  });
  test('is below or above the item on a phone, which stays in sight', () => {
    const phone = { width: 300, height: 400 };
    expect(placeBeside(menuAt(50), popup, phone, false)).toEqual({ left: 69, top: 86 });
    expect(placeBeside(menuAt(50, 340), popup, phone, false)).toEqual({ left: 69, top: 260 });
  });
});

describe('a menu in a menu', () => {
  const chosen = mock();
  const item = (name: string) =>
    jsx(ui.MenuItem, {
      title: name,
      onClick: () => {
        chosen(name);
      },
    });
  const items = [
    item('Copy'),
    jsx(ui.SubMenu, {
      title: 'Move to',
      children: [item('Work'), jsx(ui.SubMenu, { title: 'Old', children: item('Summer') })],
    }),
    item('Rename'),
  ];
  const named = (name: string): HTMLElement => {
    const found = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
      (el) => el.textContent === name,
    );
    if (found === undefined) throw new Error(`No ${name}`);
    return found;
  };
  const isOpen = (name: string): boolean => named(name).getAttribute('aria-expanded') === 'true';
  const isMenuOpen = (): boolean => one('details').hasAttribute('open');
  const focused = (): string | undefined => document.activeElement?.textContent;
  const key = (name: string): void => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
    );
  };
  const over = (name: string, pointerType = 'mouse'): void => {
    named(name).dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType }));
  };
  const show = async (): Promise<void> => {
    chosen.mockClear();
    draw(ui.Menu, { label: 'Actions', children: items });
    await flush(60);
    one('summary').focus();
    key('ArrowDown');
  };

  test('the keys stay in the menu they are in, go in, and come back one at a time', async () => {
    await show();
    expect(focused()).toBe('Copy');
    key('ArrowDown');
    key('ArrowDown');
    // The items of the other menu are passed by
    expect(focused()).toBe('Rename');
    key('ArrowUp');
    key('ArrowRight');
    expect([focused(), isOpen('Move to')]).toEqual(['Work', true]);
    key('ArrowDown');
    key('ArrowRight');
    expect(focused()).toBe('Summer');
    key('ArrowLeft');
    expect([focused(), isOpen('Old'), isOpen('Move to')]).toEqual(['Old', false, true]);
    key('Escape');
    expect([focused(), isOpen('Move to')]).toEqual(['Move to', false]);
    expect(isMenuOpen()).toBe(true);
    key('Escape');
    expect(isMenuOpen()).toBe(false);
  });

  test('from right to left, the arrows are the other way round', async () => {
    await show();
    one('details').style.direction = 'rtl';
    key('ArrowDown');
    key('ArrowRight');
    expect(isOpen('Move to')).toBe(false);
    key('ArrowLeft');
    expect(focused()).toBe('Work');
    key('ArrowRight');
    expect(focused()).toBe('Move to');
  });

  test('a press opens it and leaves the menu open, and choosing in it closes all', async () => {
    await show();
    named('Move to').click();
    expect([isOpen('Move to'), isMenuOpen()]).toEqual([true, true]);
    named('Work').click();
    expect(chosen.mock.calls).toEqual([['Work']]);
    expect(isMenuOpen()).toBe(false);
    await waitFor(() => !isOpen('Move to'));
  });

  test('the mouse opens it after a moment, and another item closes it', async () => {
    await show();
    over('Move to', 'touch');
    await flush(200);
    expect(isOpen('Move to')).toBe(false);
    over('Move to');
    expect(isOpen('Move to')).toBe(false);
    await waitFor(() => isOpen('Move to'));
    // Over a corner of another item on the way to the open ones
    over('Rename');
    over('Work');
    await flush(350);
    expect(isOpen('Move to')).toBe(true);
    over('Rename');
    await waitFor(() => !isOpen('Move to'));
  });

  test('it works in a context menu, which stays open for it', async () => {
    chosen.mockClear();
    draw(ui.ContextMenu, { label: 'Row', menu: items, children: jsx('button', { id: 'row' }) });
    await flush(60);
    one('#row').dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }),
    );
    expect(focused()).toBe('Copy');
    named('Move to').click();
    expect(isOpen('Move to')).toBe(true);
    named('Work').click();
    expect(chosen.mock.calls).toEqual([['Work']]);
    await waitFor(() => !isOpen('Move to'));
  });

  test('one that is disabled is passed by', async () => {
    draw(ui.Menu, {
      label: 'Actions',
      children: [
        item('Copy'),
        jsx(ui.SubMenu, { title: 'Off', disabled: true, children: item('A') }),
      ],
    });
    await flush(60);
    one('summary').focus();
    key('ArrowDown');
    key('ArrowDown');
    expect(focused()).toBe('Copy');
  });
});
