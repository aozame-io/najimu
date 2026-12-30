/** The steps of something that is done in order, and the numbers beside the pages of an app. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const { HomeIcon } = await import('../../../icons/src/icons');
const ui = await import('../../src/jsx/index');

afterEach(() => render(null, document.body));
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(20);
};
const texts = (selector: string): (string | null)[] =>
  [...document.querySelectorAll(selector)].map((el) => el.textContent);

describe('Steps', () => {
  const items = [
    { id: 'address', title: 'Address', description: 'Where it goes', href: '#address' },
    { id: 'pay', title: 'Payment', href: '#pay' },
    { id: 'check', title: 'Check', href: '#check' },
  ];

  test('links go back only', async () => {
    await draw(jsx(ui.Steps, { label: 'Order', items, current: 'pay' }));
    expect(texts('a')).toEqual(['Address']);
    expect(texts('li')).toEqual(['AddressDoneWhere it goes', '2Payment', '3Check']);
  });

  test('a step with an error is not done, says why, and can be gone to', async () => {
    const onSelect = mock();
    const failed = items.map(({ href: _href, ...item }) =>
      item.id === 'pay' ? { ...item, error: 'The card was declined.' } : item,
    );
    await draw(jsx(ui.Steps, { label: 'Order', items: failed, current: 'check', onSelect }));
    expect(texts('li')).toEqual([
      'AddressDoneWhere it goes',
      'PaymentThe card was declined.',
      '3Check',
    ]);
    expect(texts('button')).toEqual(['Address', 'Payment']);
    document.querySelectorAll('button')[1]?.click();
    expect(onSelect.mock.calls).toEqual([['pay']]);
  });

  test('a script is no address', async () => {
    // oxlint-disable-next-line no-script-url -- 開かないことを確かめる
    const bad = [{ id: 'a', title: 'A', href: 'javascript:alert(1)' }, ...items];
    await draw(jsx(ui.Steps, { label: 'Order', items: bad, current: 'pay' }));
    expect(document.querySelector('a')?.hasAttribute('href')).toBe(false);
  });
});

describe('the number beside a page', () => {
  const counted = (count: number, countLabel?: string) => ({
    title: 'Inbox',
    href: '#inbox',
    icon: jsx(HomeIcon, {}),
    count,
    countLabel,
  });

  test('shows and is said, up to 99, and not for none', async () => {
    const draws = async (count: number, countLabel?: string) => {
      await draw(jsx(ui.NavList, { label: 'Pages', items: [counted(count, countLabel)] }));
      const seen = document.querySelector('[class*="count"] > [aria-hidden]')?.textContent;
      const said = [...document.querySelectorAll('a')].map((el) => {
        el.querySelectorAll('[aria-hidden]').forEach((hidden) => hidden.remove());
        return el.textContent;
      });
      render(null, document.body);
      return [seen, ...said];
    };
    expect(await draws(1)).toEqual(['1', 'Inbox, 1']);
    expect(await draws(3)).toEqual(['3', 'Inbox, 3']);
    expect(await draws(120, '120 unread')).toEqual(['99+', 'Inbox, 120 unread']);
    expect(await draws(0, 'none')).toEqual([undefined, 'Inbox']);
  });

  test('also when only the icons show, and in the bar at the bottom', async () => {
    await draw(jsx(ui.NavList, { label: 'Pages', items: [counted(3)], compact: true }));
    expect(document.querySelector('a')?.textContent).toBe('Inbox3, 3');
    await draw(jsx(ui.BottomNav, { label: 'Pages', items: [counted(3)] }));
    expect(document.querySelector('a')?.textContent).toBe('Inbox3, 3');
  });
});
