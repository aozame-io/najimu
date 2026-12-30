/** A widget over the whole page, and the few words below a title. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type { DashboardItem, DashboardProps } from '../src/index';

setupDom();
const ui = await import('../src/index');

afterEach(clear);

const ITEMS: readonly DashboardItem[] = [
  { id: 'a', title: 'Orders', titleHidden: true, description: 'Since Monday' },
  { id: 'b', title: 'Sales', description: 'In euros' },
];
const show = (props: Partial<DashboardProps<DashboardItem>> = {}): void =>
  draw<DashboardProps<DashboardItem>>(ui.Dashboard<DashboardItem>, {
    label: 'Shop',
    items: ITEMS,
    children: ({ id }, { isLarge }) => `${isLarge ? 'large' : 'small'} ${id}`,
    enlargeable: true,
    ...props,
  });

describe('a widget over the whole page', () => {
  test('is a dialog with the title and what it shows with more room', async () => {
    show();
    expect(all('dialog[open]')).toEqual([]);
    named('Enlarge Sales').click();
    await flush(80);
    const dialog = one('dialog[open]');
    expect(dialog.querySelector('h2')?.textContent).toBe('Sales');
    expect(dialog.textContent).toContain('In euros');
    expect(dialog.textContent).toContain('large b');
    // The one on the page stays as it is
    expect(all('li').map((el) => el.textContent)).toEqual([
      'Orderssmall a',
      'SalesIn eurossmall b',
    ]);
    dialog.querySelector('button')?.click();
    await flush(80);
    expect(all('dialog[open]')).toEqual([]);
    expect(document.body.textContent).not.toContain('large b');
  });

  test('is there only where it is asked for, and not while the widgets are arranged', async () => {
    show({ enlargeable: false });
    expect(all('button, dialog')).toEqual([]);
    show();
    named('Enlarge Orders').click();
    await flush(80);
    expect(all('dialog[open]')).toHaveLength(1);
    show({ editing: true });
    await flush(80);
    expect(all('dialog[open], [aria-label^="Enlarge"]')).toEqual([]);
  });
});

test('the words below a title are hidden with it, and there while it is edited', () => {
  show({ enlargeable: false });
  expect(all('.najimu-description').map((el) => el.textContent)).toEqual(['In euros']);
  show({ editing: true });
  expect(all('.najimu-description').map((el) => el.textContent)).toEqual([
    'Since Monday',
    'In euros',
  ]);
});
