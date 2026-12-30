/** The pages at the start of the layout of an app: folded to icons, and with an edge to drag. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../../tests/support/stage';

setupDom();
const ui = await import('../../src/jsx/index');
const { jsx } = await import('../../../../tests/support/preact');

afterEach(clear);

const page = { title: 'Shop', children: 'Orders' };
/** Long enough for the effects of what was just drawn: the parts start to listen in them. */
const drawn = (): Promise<void> => flush(60);
const expanded = (el: HTMLElement): string | null => el.getAttribute('aria-expanded');
const toggleOf = (name: string): HTMLElement => one(`button[aria-label="${name}"][aria-expanded]`);

/** Moves that come faster than the page is drawn, as WebKit sends them. */
const dragFast = (handle: HTMLElement, xs: readonly number[]): void => {
  handle.setPointerCapture = () => undefined;
  const send = (type: string, clientX: number): void => {
    handle.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, button: 0, clientX, bubbles: true, cancelable: true }),
    );
  };
  send('pointerdown', xs[0] ?? 0);
  xs.forEach((x) => send('pointermove', x));
  send('pointerup', xs.at(-1) ?? 0);
};

const press = (el: HTMLElement, key: string): void => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
};

describe('pages folded to a row of icons', () => {
  const items = [
    { title: 'Orders', href: '#orders', current: true, items: [{ title: 'Late', href: '#late' }] },
    { title: 'Products', href: '#products' },
  ];
  test('`navCollapsible="rail"` keeps them, as icons with their titles as names', async () => {
    const nav = jsx(ui.NavList, { label: 'Pages', items });
    draw(ui.AppLayout, { ...page, nav, navCollapsible: 'rail' as const });
    await drawn();
    expect(all('.najimu-side a').map((a) => a.textContent)).toEqual(['Orders', 'Late', 'Products']);
    one('.najimu-side a').focus();
    const focused = document.activeElement;
    toggleOf('Menu').click();
    await drawn();
    expect(one('.najimu-side').className).toBe('najimu-side is-rail');
    expect(one('.najimu-app-layout').className).toBe('najimu-app-layout has-nav');
    expect(expanded(toggleOf('Menu'))).toBe('false');
    const links = all('.najimu-side a');
    // The first letter stands for an item without an icon; the pages below are not in the row
    expect(links.map((a) => [a.title, a.textContent])).toEqual([
      ['Orders', 'OOrders'],
      ['Products', 'PProducts'],
    ]);
    expect(links[0]?.getAttribute('aria-current')).toBe('page');
    expect(one('.najimu-side .najimu-nav-letter').getAttribute('aria-hidden')).toBe('true');
    // It can still be used, so the focus is not taken out of it
    expect(document.activeElement).not.toBe(toggleOf('Menu'));
    expect(focused).toBeDefined();
    // The drawer of a narrow window keeps the whole list
    expect(all('dialog a').map((a) => a.textContent)).toEqual(['Orders', 'Late', 'Products']);
  });
  test('a `NavList` is `compact` by itself too, and `compact={false}` keeps it whole in a rail', () => {
    draw(ui.NavList, { label: 'Pages', items, compact: true });
    expect(one('ul').className).toBe('najimu-nav is-compact');
    expect(all('a').length).toBe(2);
    clear();
    draw(ui.NavList, {
      label: 'Pages',
      items: [{ title: 'Orders', href: '#o', icon: jsx('i', {}) }],
    });
    expect([one('ul').className, one('a').title, one('a').textContent]).toEqual([
      'najimu-nav',
      '',
      'Orders',
    ]);
  });
});

describe('pages with an edge to drag', () => {
  test('`navResizable` gives them a handle and a width, which the keys change', async () => {
    const onNavWidthChange = mock();
    draw(ui.AppLayout, { ...page, nav: 'Pages', navResizable: true, onNavWidthChange });
    await drawn();
    const handle = named('Resize Menu');
    const side = one('.najimu-side');
    expect([
      side.style.width,
      handle.getAttribute('aria-valuenow'),
      handle.getAttribute('aria-valuemin'),
      handle.getAttribute('aria-valuemax'),
      handle.getAttribute('aria-controls'),
      handle.className,
    ]).toEqual(['220px', '220', '0', '480', side.id, 'najimu-handle is-start']);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await drawn();
    expect(one('.najimu-side').style.width).toBe('236px');
    expect(onNavWidthChange.mock.calls).toEqual([[236]]);
  });
  test('without it the pages have the width of the styles; the app may keep the width', () => {
    draw(ui.AppLayout, { ...page, nav: 'Pages', navResizable: false });
    expect([one('.najimu-side').style.width, all('[role="separator"]')]).toEqual(['', []]);
    clear();
    draw(ui.AppLayout, { ...page, nav: 'Pages', navWidth: 900 });
    expect(one('.najimu-side').style.width).toBe('480px');
  });
  test('without a button to close them, the handle does not close them either', async () => {
    draw(ui.AppLayout, { ...page, nav: 'Pages', navResizable: true, navCollapsible: false });
    await drawn();
    const handle = named('Resize Menu');
    press(handle, 'Home');
    await drawn();
    expect([handle.getAttribute('aria-valuemin'), handle.getAttribute('aria-valuenow')]).toEqual([
      '180',
      '180',
    ]);
    press(handle, 'ArrowLeft');
    await drawn();
    expect(one('.najimu-side').style.width).toBe('180px');
  });
  test('the handle closes them and opens them again, and keeps the focus', async () => {
    const onNavOpenChange = mock();
    draw(ui.AppLayout, { ...page, nav: 'Pages', navResizable: true, onNavOpenChange });
    await drawn();
    const handle = named('Resize Menu');
    handle.focus();
    press(handle, 'Home');
    await drawn();
    expect([one('.najimu-side').className, handle.getAttribute('aria-valuenow')]).toEqual([
      'najimu-side is-closed',
      '0',
    ]);
    expect([expanded(toggleOf('Menu')), document.activeElement]).toEqual(['false', handle]);
    press(handle, 'ArrowRight');
    await drawn();
    expect([one('.najimu-side').className, one('.najimu-side').style.width]).toEqual([
      'najimu-side',
      '220px',
    ]);
    expect(onNavOpenChange.mock.calls).toEqual([[false], [true]]);
  });
  test('folded to icons, the handle makes them whole again', async () => {
    const props = { ...page, nav: 'Pages', navResizable: true, navCollapsible: 'rail' as const };
    draw(ui.AppLayout, props);
    await drawn();
    toggleOf('Menu').click();
    await drawn();
    expect([one('.najimu-side').className, one('.najimu-side').style.width]).toEqual([
      'najimu-side is-rail',
      '',
    ]);
    press(named('Resize Menu'), 'End');
    await drawn();
    expect(one('.najimu-side').style.width).toBe('480px');
  });
});

describe('pages that can be put away', () => {
  test('have a button without asking for it, and none with `false`', async () => {
    draw(ui.AppLayout, { nav: 'Pages', children: 'Orders' });
    await drawn();
    expect([expanded(toggleOf('Menu')), one('header').className]).toEqual(['true', 'najimu-bar']);
    clear();
    draw(ui.AppLayout, { nav: 'Pages', children: 'Orders', navCollapsible: false });
    await drawn();
    expect([all('button[aria-expanded]'), one('header').className]).toEqual([
      [],
      'najimu-bar is-menu-only',
    ]);
  });
  test('a server draws the button only where the app asks: it needs a script', async () => {
    const { h } = await import('preact');
    const { renderToString } = await import('preact-render-to-string');
    const html = (props: object): string => renderToString(h(ui.AppLayout, { ...page, ...props }));
    expect(html({ nav: 'Pages' })).not.toContain('aria-expanded');
    expect(html({ nav: 'Pages', navCollapsible: true })).toContain('aria-expanded="true"');
  });
  test('the app may keep whether they are open', async () => {
    const onNavOpenChange = mock();
    draw(ui.AppLayout, { ...page, nav: 'Pages', navOpen: false, onNavOpenChange });
    await drawn();
    toggleOf('Menu').click();
    await drawn();
    expect(one('.najimu-side').className).toBe('najimu-side is-closed');
    expect(onNavOpenChange.mock.calls).toEqual([[true]]);
    clear();
    draw(ui.AppLayout, { ...page, nav: 'Pages', defaultNavOpen: false });
    await drawn();
    expect(expanded(toggleOf('Menu'))).toBe('false');
  });
});

describe('`remember`', () => {
  const shop = { ...page, nav: 'Pages', navResizable: true, remember: 'shop' };
  const again = async (props: object): Promise<string[]> => {
    clear();
    draw(ui.AppLayout, { ...page, nav: 'Pages', navResizable: true, ...props });
    await drawn();
    const { className, style } = one('.najimu-side');
    return [className, style.width];
  };
  afterEach(() => localStorage.clear());

  test('keeps the width and whether they are open for the next visit', async () => {
    draw(ui.AppLayout, shop);
    await drawn();
    press(named('Resize Menu'), 'ArrowRight');
    await drawn();
    expect(await again(shop)).toEqual(['najimu-side', '236px']);
    toggleOf('Menu').click();
    await drawn();
    expect(await again(shop)).toEqual(['najimu-side is-closed', '']);
    toggleOf('Menu').click();
    await drawn();
    expect(one('.najimu-side').style.width).toBe('236px');
  });
  test('keeps the width it had when it is dragged shut faster than it is drawn', async () => {
    localStorage.setItem('najimu:nav-width:shop', '280');
    draw(ui.AppLayout, shop);
    await drawn();
    dragFast(named('Resize Menu'), [280, 240, 150, 40, 0]);
    await drawn();
    expect(one('.najimu-side').className).toBe('najimu-side is-closed');
    expect(localStorage.getItem('najimu:nav-width:shop')).toBe('280');
    expect(localStorage.getItem('najimu:nav-open:shop')).toBe('false');
    toggleOf('Menu').click();
    await drawn();
    expect(one('.najimu-side').style.width).toBe('280px');
  });
  test('ends where a fast drag ends, also where it began', async () => {
    draw(ui.AppLayout, { ...shop, defaultNavWidth: 280 });
    await drawn();
    dragFast(named('Resize Menu'), [280, 200, 0, 300, 280]);
    await drawn();
    expect(one('.najimu-side').className).toBe('najimu-side');
    expect(one('.najimu-side').style.width).toBe('280px');
    expect(localStorage.getItem('najimu:nav-open:shop')).toBe('true');
  });
  test('is apart for each name, and nothing is kept without one', async () => {
    draw(ui.AppLayout, shop);
    await drawn();
    press(named('Resize Menu'), 'End');
    await drawn();
    expect(await again({ remember: 'office' })).toEqual(['najimu-side', '220px']);
    expect(await again({})).toEqual(['najimu-side', '220px']);
    press(named('Resize Menu'), 'Home');
    await drawn();
    expect(localStorage.length).toBe(1);
  });
  test('what the app keeps itself comes first, and is not written', async () => {
    localStorage.setItem('najimu:nav-width:shop', '400');
    localStorage.setItem('najimu:nav-open:shop', 'false');
    const given = { remember: 'shop', navWidth: 300, navOpen: true };
    expect(await again(given)).toEqual(['najimu-side', '300px']);
    press(named('Resize Menu'), 'Home');
    await drawn();
    expect(localStorage.getItem('najimu:nav-open:shop')).toBe('false');
    expect(localStorage.getItem('najimu:nav-width:shop')).toBe('400');
  });
  test('what makes no sense is left out, and a width is kept within the limits', async () => {
    localStorage.setItem('najimu:nav-width:shop', '{"a"');
    localStorage.setItem('najimu:nav-open:shop', '"no"');
    expect(await again({ remember: 'shop' })).toEqual(['najimu-side', '220px']);
    localStorage.setItem('najimu:nav-width:shop', '9999');
    expect(await again({ remember: 'shop' })).toEqual(['najimu-side', '480px']);
  });
  test('works on where nothing can be kept', async () => {
    const own = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new DOMException('not here', 'SecurityError');
      },
    });
    await again({ remember: 'shop' });
    press(named('Resize Menu'), 'ArrowRight');
    await drawn();
    if (own !== undefined) Object.defineProperty(globalThis, 'localStorage', own);
    expect(one('.najimu-side').style.width).toBe('236px');
  });
  test('keeps the part at the end too', async () => {
    // With pages, the part at the end is in a drawer in a window of up to 1056px, and a drawer is not kept
    const wide = { matches: false, addEventListener: mock(), removeEventListener: mock() };
    globalThis.matchMedia = () => wide as unknown as MediaQueryList;
    const props = { aside: 'Total', asideResizable: true, remember: 'shop' };
    await again(props);
    press(named('Resize Side panel'), 'ArrowLeft');
    toggleOf('Side panel').click();
    await drawn();
    await again(props);
    expect([one('aside').className, one('aside').style.width]).toEqual([
      'najimu-aside is-closed',
      '336px',
    ]);
  });
});
