/** The sides of the layout of an app: the part at the end, and pages that can be put away. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../../tests/support/stage';

setupDom();
const ui = await import('../../src/jsx/index');
const [PHONE, TABLET, WIDE] = [390, 820, 1280];
/** How wide the window is, as `matchMedia` tells it. */
let windowWidth = WIDE;
const watchers = new Set<() => void>();
function resizeTo(width: number): void {
  windowWidth = width;
  watchers.forEach((tell) => {
    tell();
  });
}
beforeEach(() => {
  windowWidth = WIDE;
  watchers.clear();
  globalThis.matchMedia = (query) =>
    ({
      get matches() {
        return windowWidth <= Number(/width <= (\d+)px/u.exec(query)?.[1]);
      },
      addEventListener: (_: string, tell: () => void) => void watchers.add(tell),
      removeEventListener: (_: string, tell: () => void) => void watchers.delete(tell),
    }) as unknown as MediaQueryList;
});
afterEach(clear);

const page = { title: 'Shop', children: 'Orders' };
/** Long enough for the effects of what was just drawn: the parts start to listen in them. */
const drawn = (): Promise<void> => flush(60);
const expanded = (el: HTMLElement): string | null => el.getAttribute('aria-expanded');
/** The button of a wide window is the one that says whether the part is open. */
const toggleOf = (name: string): HTMLElement => one(`button[aria-label="${name}"][aria-expanded]`);

describe('the part at the end of the layout', () => {
  test('is a named landmark after the content, open, with a button that says so', () => {
    draw(ui.AppLayout, { ...page, aside: 'Total', asideLabel: 'Details' });
    const aside = one('aside');
    expect([aside.getAttribute('aria-label'), aside.textContent, aside.style.width]).toEqual([
      'Details',
      'Total',
      '320px',
    ]);
    expect(one('main').compareDocumentPosition(aside)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const toggle = toggleOf('Details');
    expect([expanded(toggle), toggle.getAttribute('aria-controls')]).toEqual(['true', aside.id]);
    expect(one('.najimu-app-layout').className).toBe('najimu-app-layout has-aside');
    expect(all('[role="separator"]')).toEqual([]);
  });
  test('without a name it has the one of the words, and a bar for its button alone', () => {
    draw(ui.AppLayout, { aside: 'Total', children: 'Orders' });
    expect(one('aside').getAttribute('aria-label')).toBe('Side panel');
    expect(one('header').className).toBe('najimu-bar');
  });
  test('the button closes and opens it, and tells the app', async () => {
    const onAsideOpenChange = mock();
    draw(ui.AppLayout, { ...page, aside: 'Total', asideLabel: 'Details', onAsideOpenChange });
    toggleOf('Details').click();
    await drawn();
    expect([one('aside').className, expanded(toggleOf('Details'))]).toEqual([
      'najimu-aside is-closed',
      'false',
    ]);
    toggleOf('Details').click();
    await drawn();
    expect(one('aside').className).toBe('najimu-aside');
    expect(onAsideOpenChange.mock.calls).toEqual([[false], [true]]);
  });
  test('closed at first where the app says so; the app keeps it where it gives `asideOpen`', async () => {
    draw(ui.AppLayout, { ...page, aside: 'Total', defaultAsideOpen: false });
    expect(one('aside').className).toBe('najimu-aside is-closed');
    clear();
    const onAsideOpenChange = mock();
    draw(ui.AppLayout, { ...page, aside: 'Total', asideOpen: true, onAsideOpenChange });
    toggleOf('Side panel').click();
    await drawn();
    expect(one('aside').className).toBe('najimu-aside');
    expect(onAsideOpenChange.mock.calls).toEqual([[false]]);
  });
  test('closed with the focus in it, the focus goes to its button', async () => {
    const { jsx } = await import('../../../../tests/support/preact');
    const aside = jsx('button', { id: 'inside', children: 'Save' });
    draw(ui.AppLayout, { ...page, aside, asideOpen: true });
    await drawn();
    one('aside #inside').focus();
    draw(ui.AppLayout, { ...page, aside, asideOpen: false });
    await drawn();
    expect(document.activeElement).toBe(toggleOf('Side panel'));
  });
  test('closed with the focus elsewhere, the focus stays', async () => {
    const { jsx } = await import('../../../../tests/support/preact');
    const actions = jsx('button', { id: 'other', children: 'Help' });
    draw(ui.AppLayout, { ...page, actions, aside: 'Total', asideOpen: true });
    await drawn();
    one('#other').focus();
    draw(ui.AppLayout, { ...page, actions, aside: 'Total', asideOpen: false });
    await drawn();
    expect(document.activeElement).toBe(one('#other'));
  });
  test('its edge is a handle with the width as its value, and the keys change it', async () => {
    const onAsideWidthChange = mock();
    draw(ui.AppLayout, {
      ...page,
      aside: 'Total',
      asideLabel: 'Details',
      asideResizable: true,
      defaultAsideWidth: 400,
      onAsideWidthChange,
    });
    await drawn();
    const handle = named('Resize Details');
    const read = () =>
      ['aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-orientation', 'aria-controls'].map(
        (name) => handle.getAttribute(name),
      );
    expect(read()).toEqual(['400', '240', '640', 'vertical', one('aside').id]);
    expect(handle.tabIndex).toBe(0);
    // What is in the part scrolls by itself, so that the handle does not scroll away with it
    expect([handle.parentElement, one('.najimu-aside-body').contains(handle)]).toEqual([
      one('aside'),
      false,
    ]);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await drawn();
    expect([read()[0], one('aside').style.width]).toEqual(['416', '416px']);
    expect(onAsideWidthChange.mock.calls).toEqual([[416]]);
  });
  test('the app keeps the width where it gives one, within the limits', async () => {
    const onAsideWidthChange = mock();
    const props = { ...page, aside: 'Total', asideResizable: true, onAsideWidthChange };
    draw(ui.AppLayout, { ...props, asideWidth: 2000 });
    await drawn();
    expect(one('aside').style.width).toBe('640px');
    named('Resize Side panel').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    await drawn();
    expect(one('aside').style.width).toBe('640px');
    expect(onAsideWidthChange.mock.calls).toEqual([[240]]);
  });
});

describe('the part at the end in a narrow window', () => {
  /** happy-dom's dialog tells nothing when it closes without having been shown as a modal. */
  const drawer = (): HTMLDialogElement => one('dialog') as HTMLDialogElement;
  test('is also in a drawer with its name, which a second button opens', () => {
    draw(ui.AppLayout, { ...page, aside: 'Total', asideLabel: 'Details' });
    expect(one('dialog h2').textContent).toBe('Details');
    expect(drawer().textContent).toContain('Total');
    const opener = one('button[aria-label="Details"][commandfor]');
    expect(opener.getAttribute('commandfor')).toBe(drawer().id);
  });
  test('the app opens and closes the drawer as it does the part, but not when the page comes up', async () => {
    resizeTo(PHONE);
    const props = { ...page, aside: 'Total' };
    draw(ui.AppLayout, { ...props, asideOpen: true });
    await drawn();
    expect(drawer().open).toBe(false);
    draw(ui.AppLayout, { ...props, asideOpen: false });
    await drawn();
    draw(ui.AppLayout, { ...props, asideOpen: true });
    await drawn();
    expect(drawer().open).toBe(true);
    draw(ui.AppLayout, { ...props, asideOpen: false });
    await drawn();
    expect(drawer().open).toBe(false);
  });
  test('a drawer that is closed tells the app, so that it can be opened again', async () => {
    resizeTo(PHONE);
    const onAsideOpenChange = mock();
    draw(ui.AppLayout, { ...page, aside: 'Total', onAsideOpenChange });
    await drawn();
    drawer().showModal();
    drawer().close();
    await drawn();
    expect(onAsideOpenChange.mock.calls).toEqual([[false]]);
    expect(one('aside').className).toBe('najimu-aside is-closed');
  });
  test('in a wide window the drawer stays closed, and a window that gets wide closes it', async () => {
    const props = { ...page, aside: 'Total' };
    draw(ui.AppLayout, { ...props, asideOpen: false });
    await drawn();
    draw(ui.AppLayout, { ...props, asideOpen: true });
    await drawn();
    expect(drawer().open).toBe(false);
    resizeTo(PHONE);
    drawer().showModal();
    resizeTo(PHONE);
    expect(drawer().open).toBe(true);
    const onAsideOpenChange = mock();
    draw(ui.AppLayout, { ...props, asideOpen: true, onAsideOpenChange });
    await drawn();
    resizeTo(WIDE);
    await drawn();
    expect(drawer().open).toBe(false);
    expect(onAsideOpenChange).not.toHaveBeenCalled();
  });
});

describe('the part at the end on a tablet held upright', () => {
  const drawerOf = (name: string): HTMLDialogElement =>
    one(
      `#${one(`button[aria-label="${name}"][commandfor]`).getAttribute('commandfor') ?? ''}`,
    ) as HTMLDialogElement;
  const props = { ...page, aside: 'Total', asideLabel: 'Details' };
  test('with pages it is in its drawer, and the app opens that', async () => {
    resizeTo(TABLET);
    draw(ui.AppLayout, { ...props, nav: 'Pages', asideOpen: false });
    await drawn();
    expect(one('.najimu-app-layout').className).toContain('has-both');
    draw(ui.AppLayout, { ...props, nav: 'Pages', asideOpen: true });
    await drawn();
    expect(drawerOf('Details').open).toBe(true);
  });
  test('without pages it stays beside the content', async () => {
    resizeTo(TABLET);
    draw(ui.AppLayout, { ...props, asideOpen: false });
    await drawn();
    expect(one('.najimu-app-layout').className).not.toContain('has-both');
    draw(ui.AppLayout, { ...props, asideOpen: true });
    await drawn();
    expect(drawerOf('Details').open).toBe(false);
  });
  test('turned on its side, the drawer closes and the part is open beside the content', async () => {
    resizeTo(TABLET);
    draw(ui.AppLayout, { ...props, nav: 'Pages' });
    await drawn();
    drawerOf('Details').showModal();
    resizeTo(WIDE);
    await drawn();
    expect(drawerOf('Details').open).toBe(false);
    expect(one('aside').className).toBe('najimu-aside');
  });
  test('closing the drawer is not what the browser remembers', async () => {
    const kept = { ...props, nav: 'Pages', remember: 'tablet-test' };
    resizeTo(TABLET);
    draw(ui.AppLayout, kept);
    await drawn();
    drawerOf('Details').showModal();
    drawerOf('Details').close();
    await drawn();
    clear();
    resizeTo(WIDE);
    draw(ui.AppLayout, kept);
    await drawn();
    expect(one('aside').className).toBe('najimu-aside');
  });
});

describe('pages that can be put away', () => {
  test('have a button in a wide window too, which hides them and gives their room to the content', async () => {
    const { jsx } = await import('../../../../tests/support/preact');
    const nav = jsx('button', { children: 'Orders' });
    draw(ui.AppLayout, { ...page, nav, navCollapsible: true });
    await drawn();
    const toggle = toggleOf('Menu');
    const side = one('.najimu-side');
    expect([expanded(toggle), toggle.getAttribute('aria-controls')]).toEqual(['true', side.id]);
    one('.najimu-side button').focus();
    toggle.click();
    await drawn();
    expect([one('.najimu-side').className, expanded(toggleOf('Menu'))]).toEqual([
      'najimu-side is-closed',
      'false',
    ]);
    expect(one('.najimu-app-layout').className).toBe('najimu-app-layout');
    expect(document.activeElement).toBe(toggleOf('Menu'));
    toggleOf('Menu').click();
    await drawn();
    expect(one('.najimu-app-layout').className).toBe('najimu-app-layout has-nav');
  });
  test('without `navCollapsible` there is only the button of the narrow window', () => {
    draw(ui.AppLayout, { ...page, nav: 'Pages' });
    expect(all('button[aria-expanded]')).toEqual([]);
    expect(one('.najimu-side').className).toBe('najimu-side');
  });
  test('a menu left open in its drawer is closed when the window gets wide', async () => {
    resizeTo(PHONE);
    draw(ui.AppLayout, { ...page, nav: 'Pages' });
    await drawn();
    const menu = one('dialog') as HTMLDialogElement;
    menu.showModal();
    resizeTo(WIDE);
    expect(menu.open).toBe(false);
  });
});
