/** What each role may do, the teams, and the switch between organizations. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type {
  AllowedByRole,
  OrgChartProps,
  OrgUnit,
  PermissionChange,
  PermissionTableProps,
} from '../src/index';

setupDom();
const ui = await import('../src/index');
const { en, organizationJa: ja, organizationZhHans: zhHans } = await import('../src/words');

afterEach(clear);

describe('the table of permissions', () => {
  const PERMISSIONS = [
    { id: 'view', title: 'View', group: 'Projects' },
    { id: 'edit', title: 'Edit', group: 'Projects', needs: ['view'] },
    { id: 'pay', title: 'Pay', description: 'With the card on file' },
  ];
  const ROLES = [
    { id: 'owner', title: 'Owner', fixed: true },
    { id: 'member', title: 'Member' },
  ];
  const OWNER = ['view', 'edit', 'pay'];
  const box = (name: string): HTMLInputElement => {
    const el = named(name);
    if (!(el instanceof HTMLInputElement)) throw new Error(`no box ${name}`);
    return el;
  };
  const show = async (props: Partial<PermissionTableProps> = {}) => {
    draw(ui.PermissionTable, {
      label: 'Permissions',
      permissions: PERMISSIONS,
      roles: ROLES,
      ...props,
    });
    await flush();
  };

  test('has a row for each permission under its heading, and a column for each role', async () => {
    await show({ defaultValue: { owner: OWNER } });
    expect(all('thead th').map((el) => el.textContent)).toEqual(['Permission', 'Owner', 'Member']);
    expect(all('tbody')).toHaveLength(2);
    expect(one('th[scope="rowgroup"]').textContent).toBe('Projects');
    expect(box('View: Owner').checked).toBe(true);
    expect(box('View: Owner').disabled).toBe(true);
    expect(box('View: Member').checked).toBe(false);
  });
  test('changes what belongs together, says so, and tells the app', async () => {
    const onChange = mock((_value: AllowedByRole, _change: PermissionChange): void => undefined);
    await show({ defaultValue: { owner: OWNER }, onChange });
    box('Edit: Member').click();
    await flush();
    expect(box('View: Member').checked).toBe(true);
    expect(one('[role="status"]').textContent).toBe('Also on: View');
    expect(onChange.mock.calls[0]).toEqual([
      { owner: OWNER, member: ['edit', 'view'] },
      { role: 'member', permission: 'edit', allowed: true, also: ['view'] },
    ]);
    box('View: Member').click();
    await flush();
    expect(box('Edit: Member').checked).toBe(false);
    expect(one('[role="status"]').textContent).toBe('Also off: Edit');
    box('Pay: Member').click();
    await flush();
    expect(one('[role="status"]').textContent).toBe('');
  });
  test('shows the value of the app, whatever was pressed', async () => {
    await show({ value: { member: ['view'] } });
    box('View: Member').click();
    await flush();
    expect(box('View: Member').checked).toBe(true);
  });
  test('sends role and permission with a form', async () => {
    await show({ defaultValue: { owner: OWNER, member: ['view'] }, name: 'may' });
    expect(box('View: Member').name).toBe('may');
    expect(box('View: Member').value).toBe('member:view');
  });
  test('to look at, it has words in place of the boxes', async () => {
    await show({ value: { member: ['view'] }, readOnly: true });
    expect(all('input')).toEqual([]);
    expect(all('td').map((el) => el.textContent)).toEqual([
      'Not allowed',
      'Allowed',
      'Not allowed',
      'Not allowed',
      'Not allowed',
      'Not allowed',
    ]);
  });
});

describe('the chart of teams', () => {
  const UNITS: OrgUnit[] = [
    {
      id: 'all',
      title: 'Harbor',
      count: 1,
      children: [
        {
          id: 'product',
          title: 'Product',
          lead: { name: 'Ada', title: 'Head of product' },
          count: 12,
          children: [{ id: 'design', title: 'Design' }],
        },
        { id: 'sales', title: 'Sales', children: [] },
      ],
    },
  ];
  const teams = (): string[] => all('li').map((el) => el.firstElementChild?.textContent ?? '');

  test('shows two levels, with who leads and how many people', async () => {
    draw<OrgChartProps>(ui.OrgChart, { label: 'Teams', units: UNITS });
    await flush();
    expect(teams()).toEqual(['Harbor1 person2', 'ProductAAdaHead of product12 people1', 'Sales']);
    expect(named('Teams').getAttribute('role')).toBe('region');
    // Without `onSelect` only what opens is a button
    expect(all('button').map((el) => el.getAttribute('aria-expanded'))).toEqual(['true', 'false']);
  });
  test('opens and closes a team, and tells the app', async () => {
    const onExpand = mock((_expanded: string[], _id: string): void => undefined);
    draw<OrgChartProps>(ui.OrgChart, { label: 'Teams', units: UNITS, onExpand });
    named('Teams in Product: 1').click();
    await flush();
    expect(teams()).toHaveLength(4);
    named('Teams in Harbor: 2').click();
    await flush();
    expect(teams()).toHaveLength(1);
    expect(onExpand.mock.calls).toEqual([
      [['all', 'product'], 'product'],
      [['product'], 'all'],
    ]);
  });
  test('keeps to what the app says is open', async () => {
    draw<OrgChartProps>(ui.OrgChart, { label: 'Teams', units: UNITS, expanded: [] });
    named('Teams in Harbor: 2').click();
    await flush();
    expect(teams()).toHaveLength(1);
  });
  test('a team can be chosen', async () => {
    const onSelect = mock((_id: string): void => undefined);
    draw<OrgChartProps>(ui.OrgChart, { label: 'Teams', units: UNITS, selected: 'sales', onSelect });
    await flush();
    const chosen = one('[aria-current="true"]');
    expect(chosen.textContent).toBe('Sales');
    chosen.click();
    expect(onSelect.mock.calls).toEqual([['sales']]);
  });
});

describe('the switch between organizations', () => {
  const ORGANIZATIONS = [
    { id: 'a', name: 'Harbor', detail: 'Free' },
    { id: 'b', name: 'North' },
  ];
  test('says which one is open, and goes to another', async () => {
    const onSelect = mock((_id: string): void => undefined);
    draw(ui.OrgSwitcher, { organizations: ORGANIZATIONS, selected: 'a', onSelect });
    await flush();
    expect(one('summary').textContent).toContain('Harbor');
    expect(one('summary').textContent).toContain('Switch organization');
    const items = all('[role="menuitemradio"]');
    expect(items.map((el) => el.getAttribute('aria-checked'))).toEqual(['true', 'false']);
    const details = one('details');
    details.setAttribute('open', '');
    items[1]?.click();
    expect(details.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(one('summary'));
    // The one that is open already is nowhere to go
    items[0]?.click();
    expect(onSelect.mock.calls).toEqual([['b']]);
  });
  test('one that the app does not know any more is named by its id', async () => {
    draw(ui.OrgSwitcher, { organizations: [], selected: 'gone', onSelect: () => undefined });
    await flush();
    expect(one('summary').textContent).toContain('gone');
  });
});

test('the words are there in each language, and take the same things', () => {
  const own = Object.keys(ja);
  expect(own.toSorted()).toEqual(Object.keys(zhHans).toSorted());
  expect(own.filter((key) => !(key in en))).toEqual([]);
  [ja, zhHans].forEach((words) => {
    expect(words.roleOf('Ada')).toContain('Ada');
    expect(words.actionsFor('Ada')).toContain('Ada');
    expect(words.lastWithRole('Owner')).toContain('Owner');
    expect(words.notEmails(['a', 'b'])).toContain('a、b');
    expect(words.resendTo('a@x.io')).toContain('a@x.io');
    expect(words.revokeFor('a@x.io')).toContain('a@x.io');
    expect(words.allows('View', 'Admin')).toMatch(/View.*Admin/u);
    expect(words.alsoOn(['View'])).toContain('View');
    expect(words.alsoOff(['View'])).toContain('View');
    expect(words.people(3)).toContain('3');
    expect(words.teamsIn('Sales')).toContain('Sales');
  });
});
