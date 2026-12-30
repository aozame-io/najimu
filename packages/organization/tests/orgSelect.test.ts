/** The field that chooses a person, a department or a title out of an organization. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type { OrgData, OrgSelectProps } from '../src/index';

setupDom();
const ui = await import('../src/index');

// happy-dom has no popovers: this is what the parts use of them
beforeEach(() => {
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
});
afterEach(clear);

const ORG: OrgData = {
  units: [
    { id: 'top', name: 'Harbor' },
    { id: 'sales', name: 'Sales', parent: 'top' },
    { id: 'shops', name: 'Shops', parent: 'sales' },
    { id: 'money', name: 'Finance', parent: 'top' },
  ],
  members: [
    { id: 'ada', name: 'Ada', unit: 'top', title: 'Director' },
    { id: 'ben', name: 'Ben', unit: 'sales', title: 'Head', email: 'ben@example.com' },
    { id: 'cho', name: 'Cho', unit: 'shops' },
    { id: 'dai', name: 'Dai' },
  ],
};

const press = async (el: HTMLElement): Promise<void> => {
  el.click();
  await flush(60);
};
const type = async (el: HTMLElement, text: string): Promise<void> => {
  if (!(el instanceof HTMLInputElement)) throw new Error('no field');
  el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
};
describe('the field', () => {
  const show = async (props: Partial<OrgSelectProps> = {}): Promise<HTMLInputElement> => {
    draw<OrgSelectProps>(ui.OrgSelect, {
      'aria-label': 'Approver',
      org: ORG,
      kind: 'person',
      ...props,
    });
    await flush(60);
    const el = named('Approver');
    if (!(el instanceof HTMLInputElement)) throw new Error('no field');
    return el;
  };
  test('finds people by department, and tells the id and the name', async () => {
    const onChange = mock((_id: unknown, _item: unknown): void => undefined);
    const el = await show({ onChange, name: 'approver' });
    await type(el, 'sales');
    const options = all('[role="option"]');
    expect(options.map((option) => option.textContent)).toEqual(['BenSales · Head', 'ChoShops']);
    await press(options[0] ?? el);
    expect(onChange.mock.calls[0]?.[0]).toBe('ben');
    expect(onChange.mock.calls[0]?.[1]).toMatchObject({ id: 'ben', title: 'Ben' });
    expect(el.value).toBe('Ben');
    expect(one('input[name="approver"]')).toHaveProperty('value', 'ben');
    await type(el, '');
    expect(onChange.mock.calls[1]).toEqual([undefined, undefined]);
  });
  test('says that somebody left, but not while it is loading, and still sends them', async () => {
    const gone = { value: 'zoe', name: 'approver' };
    const el = await show(gone);
    expect(el.value).toBe('No longer there');
    expect(one('input[name="approver"]')).toHaveProperty('value', 'zoe');
    await show({ ...gone, loading: true });
    expect(el.value).toBe('');
    await show({ kind: 'title', value: 'Intern' });
    expect(el.value).toBe('Intern');
  });
  test('goes back to the first choice with the form', async () => {
    const el = await show({ defaultValue: 'ada' });
    const form = document.createElement('form');
    const host = el.closest('body > div');
    host?.before(form);
    if (host !== null) form.append(host);
    await type(el, '');
    expect(el.value).toBe('');
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('blur'));
    await flush();
    form.reset();
    await flush(60);
    expect(el.value).toBe('Ada');
  });
});
