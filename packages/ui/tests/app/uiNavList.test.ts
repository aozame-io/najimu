/** The list of pages: sections and folders that open and close, the keys, the search, the memory. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { NavEntry } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
const { jsx } = await import('../../../../tests/support/preact');
const { entriesFitting, pagesIn } = await import('../../src/jsx/navigation/navEntries');

afterEach(() => {
  clear();
  localStorage.clear();
});
const drawn = (): Promise<void> => flush(60);

const pagesOf = (current = '#home'): NavEntry[] => [
  { title: 'Home', href: '#home', current: current === '#home' },
  {
    section: true,
    id: 'shop',
    title: 'Shop',
    items: [
      { title: 'Orders', href: '#orders', items: [{ title: 'Late', href: '#late' }] },
      {
        id: 'reports',
        title: 'Reports',
        items: [
          { title: 'Sales', href: '#sales', current: current === '#sales' },
          { title: 'Taxes', href: '#taxes', keywords: 'money' },
        ],
      },
    ],
  },
];
const list = { label: 'Pages', items: pagesOf(), collapsible: true };
const names = (): string[] => all('a, button.najimu-nav-link').map((el) => el.textContent);
const rowOf = (name: string): HTMLElement => {
  const row = all('[data-nav]').find((el) => el.textContent === name);
  if (row === undefined) throw new Error(`no row ${name}`);
  return row;
};
const press = async (name: string, key: string): Promise<string | undefined> => {
  rowOf(name).focus();
  rowOf(name).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  await drawn();
  return document.activeElement?.textContent;
};

describe('sections and folders', () => {
  test('without `collapsible` all shows, and nothing is a button', () => {
    draw(ui.NavList, { label: 'Pages', items: pagesOf() });
    expect(all('a').map((a) => a.textContent)).toEqual([
      'Home',
      'Orders',
      'Late',
      'Sales',
      'Taxes',
    ]);
    expect(all('button')).toEqual([]);
    const reports = all('ul').at(-1);
    expect(
      document.querySelector(`#${reports?.getAttribute('aria-labelledby')}`)?.textContent,
    ).toBe('Reports');
  });
  test('sections are open at first, and folders are closed', async () => {
    draw(ui.NavList, list);
    await drawn();
    expect(names()).toEqual(['Home', 'Shop', 'Orders', 'Reports']);
    rowOf('Reports').click();
    await drawn();
    expect(names()).toEqual(['Home', 'Shop', 'Orders', 'Reports', 'Sales', 'Taxes']);
    expect(rowOf('Reports').getAttribute('aria-controls')).toBe(
      rowOf('Sales').closest('ul')?.id ?? '',
    );
    rowOf('Shop').click();
    await drawn();
    expect(names()).toEqual(['Home', 'Shop']);
  });
  test('a page with pages below it has a link and a button with its name', async () => {
    draw(ui.NavList, list);
    await drawn();
    const button = one('button[aria-labelledby]');
    expect(document.querySelector(`#${button.getAttribute('aria-labelledby')}`)?.textContent).toBe(
      'Orders',
    );
    button.click();
    await drawn();
    expect([one('button[aria-labelledby]').getAttribute('aria-expanded'), names()[3]]).toEqual([
      'true',
      'Late',
    ]);
  });
  test('the way to the page that is shown opens, and may be closed after that', async () => {
    draw(ui.NavList, list);
    await drawn();
    draw(ui.NavList, { ...list, items: pagesOf('#sales') });
    await drawn();
    expect(names()).toContain('Sales');
    rowOf('Reports').click();
    await drawn();
    draw(ui.NavList, { ...list, items: pagesOf('#sales') });
    await drawn();
    expect(names()).not.toContain('Sales');
  });
  test('the app may keep what is open', async () => {
    const onExpand = mock();
    draw(ui.NavList, { ...list, expanded: ['shop', 'later'], onExpand });
    await drawn();
    rowOf('Reports').click();
    rowOf('Shop').click();
    await drawn();
    expect(onExpand.mock.calls).toEqual([[['shop', 'later', 'reports']], [['later']]]);
    expect(names()).toEqual(['Home', 'Shop', 'Orders', 'Reports']);
    onExpand.mockClear();
    draw(ui.NavList, { ...list, items: pagesOf('#sales'), expanded: ['shop'], onExpand });
    await drawn();
    expect(onExpand.mock.calls).toEqual([[['shop', 'reports']]]);
  });
  test('`remember` keeps what was changed, and what is new is as the app wants it', async () => {
    draw(ui.NavList, { ...list, remember: 'shop' });
    await drawn();
    rowOf('Reports').click();
    await drawn();
    clear();
    const more: NavEntry = {
      section: true,
      id: 'office',
      title: 'Office',
      items: [{ title: 'Desk', href: '#desk' }],
    };
    draw(ui.NavList, { ...list, items: [...pagesOf(), more], remember: 'shop' });
    await drawn();
    expect(names()).toEqual([
      'Home',
      'Shop',
      'Orders',
      'Reports',
      'Sales',
      'Taxes',
      'Office',
      'Desk',
    ]);
  });
});

describe('the keys', () => {
  test('go up and down, open, close, and go in and out', async () => {
    draw(ui.NavList, list);
    await drawn();
    expect(await press('Home', 'ArrowDown')).toBe('Shop');
    expect(await press('Shop', 'ArrowRight')).toBe('Orders');
    expect(await press('Reports', 'ArrowRight')).toBe('Reports');
    expect(await press('Reports', 'ArrowRight')).toBe('Sales');
    expect(await press('Taxes', 'ArrowLeft')).toBe('Reports');
    expect(await press('Reports', 'ArrowLeft')).toBe('Reports');
    expect(names()).not.toContain('Sales');
    expect(await press('Reports', 'ArrowLeft')).toBe('Shop');
    expect(await press('Shop', 'ArrowUp')).toBe('Home');
    expect(await press('Home', 'ArrowUp')).toBe('Home');
    expect(await press('Home', 'End')).toBe('Reports');
    expect(await press('Reports', 'Home')).toBe('Home');
  });
  test('without `collapsible` they scroll the page as ever', () => {
    draw(ui.NavList, { label: 'Pages', items: pagesOf() });
    const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
    one('a').dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
  });
});

describe('the search', () => {
  test('finds by title, keywords and the names above, in any case', () => {
    const found = (text: string) => pagesIn(entriesFitting(pagesOf(), text));
    expect(['TAXES', 'money', 'shop ta', 'reports', 'home sales', '  '].map(found)).toEqual([
      1, 1, 1, 2, 0, 5,
    ]);
  });
  test('shows what is found with all it is in, and says how much', async () => {
    draw(ui.NavList, { ...list, filter: '' });
    await drawn();
    expect(one('[role="status"]').textContent).toBe('');
    draw(ui.NavList, { ...list, filter: 'tax' });
    await drawn();
    expect([names(), one('[role="status"]').textContent]).toEqual([
      ['Shop', 'Reports', 'Taxes'],
      '1 result',
    ]);
    // Closed for this search only
    rowOf('Reports').click();
    await drawn();
    expect(names()).toEqual(['Shop', 'Reports']);
    draw(ui.NavList, { ...list, filter: 'sal' });
    await drawn();
    expect(names()).toEqual(['Shop', 'Reports', 'Sales']);
    draw(ui.NavList, { ...list, filter: 'zzz' });
    await drawn();
    expect([names(), one('.najimu-nav-none').textContent]).toEqual([[], 'No results']);
    draw(ui.NavList, { ...list, filter: '' });
    await drawn();
    expect(names()).toEqual(['Home', 'Shop', 'Orders', 'Reports']);
  });
});

describe('a Sidebar', () => {
  const type = async (text: string): Promise<void> => {
    const input = one('input') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await drawn();
  };
  test('searches the list in it, and tells the app the words', async () => {
    const onSearch = mock();
    draw(ui.Sidebar, { title: 'Shop', search: true, onSearch, children: jsx(ui.NavList, list) });
    await drawn();
    expect(one('input').getAttribute('aria-label')).toBe('Find');
    await type('late');
    expect(names()).toEqual(['Shop', 'Orders', 'Late']);
    await type('');
    expect(names()).toEqual(['Home', 'Shop', 'Orders', 'Reports']);
    expect(onSearch.mock.calls).toEqual([['late'], ['']]);
  });
  test('folded to icons only the pages are left, those of folders too', async () => {
    const nav = jsx(ui.Sidebar, {
      title: 'Najimu',
      search: true,
      footer: 'Mia',
      children: jsx(ui.NavList, list),
    });
    draw(ui.AppLayout, {
      nav,
      navCollapsible: 'rail' as const,
      defaultNavOpen: false,
      children: 'x',
    });
    await drawn();
    const side = one('.najimu-side');
    expect(side.querySelector('input')).toBeNull();
    expect(side.textContent).not.toContain('Mia');
    expect([...side.querySelectorAll('a')].map((a) => a.title)).toEqual([
      'Home',
      'Orders',
      'Sales',
      'Taxes',
    ]);
  });
});
