/** Where the layout of an app shows its name: over the pages, or in the bar. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';

setupDom();
const ui = await import('../../src/jsx/index');
const { jsx } = await import('../../../../tests/support/preact');

afterEach(clear);

const page = { title: 'Shop', children: 'Orders' };

describe('the name of the app', () => {
  test('the name of the app is over them, and a `Sidebar` with a title has its own there', () => {
    draw(ui.AppLayout, { ...page, nav: 'Pages' });
    expect(one('.najimu-side > .najimu-side-title').textContent).toBe('Shop');
    clear();
    const own = jsx(ui.Sidebar, { title: 'Office', children: 'Pages' });
    draw(ui.AppLayout, { ...page, nav: own });
    expect(all('.najimu-side [data-sidebar="titled"]')).toHaveLength(1);
    clear();
    draw(ui.AppLayout, { ...page, nav: jsx(ui.Sidebar, { children: 'Pages' }) });
    expect(all('[data-sidebar="titled"]')).toHaveLength(0);
  });
  test('without a name, buttons and pages there is no bar', async () => {
    draw(ui.AppLayout, { children: 'Sign in' });
    await flush(60);
    expect(all('header')).toHaveLength(0);
  });
});
