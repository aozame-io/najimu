/** The people of an organization and the invitations. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type {
  Invitation,
  InvitationListProps,
  Member,
  MemberListProps,
  MemberSearch,
} from '../src/index';

setupDom();
const { jsx } = await import('../../../tests/support/preact');
const { MenuItem } = await import('#ui');
const ui = await import('../src/index');

afterEach(clear);

const ROLES = [
  { id: 'owner', title: 'Owner', disabled: true },
  { id: 'admin', title: 'Admin' },
  { id: 'viewer', title: 'Viewer' },
];
const MEMBERS: Member[] = [
  { id: 'ada', name: 'Ada Lovelace', email: 'ada@x.io', role: 'owner' },
  { id: 'ben', name: 'ベン', email: 'ben@x.io', role: 'admin' },
  { id: 'cy', name: 'Cy Young', role: 'viewer', detail: 'Design' },
];
const rows = (): string[] => all('li').map((el) => el.textContent);
const select = (name: string): HTMLSelectElement => {
  const el = named(name);
  if (!(el instanceof HTMLSelectElement)) throw new Error(`no list ${name}`);
  return el;
};
const choose = async (name: string, value: string): Promise<void> => {
  select(name).value = value;
  select(name).dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
};
const search = async (text: string): Promise<void> => {
  const el = one('input[type="search"]');
  if (el instanceof HTMLInputElement) el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
};

describe('the list of members', () => {
  const show = async (props: Partial<MemberListProps> = {}) => {
    draw(ui.MemberList<Member>, { label: 'Members', members: MEMBERS, roles: ROLES, ...props });
    await flush();
  };

  test('names each with the role, and the one who looks', async () => {
    await show({ you: 'ada' });
    expect(rows()[0]).toContain('Ada Lovelace');
    expect(rows()[0]).toContain('You');
    expect(rows()[0]).toContain('Role: Owner');
    expect(rows()[2]).toContain('Design');
    expect(all('select')).toEqual([]);
  });
  test('tells the app of another role, and shows what the app has', async () => {
    const onRole = mock((_member: Member, _role: string): void => undefined);
    await show({ onRole });
    await choose('Role: ベン', 'viewer');
    expect(onRole.mock.calls.map(([{ id }, role]) => [id, role])).toEqual([['ben', 'viewer']]);
    // The app did not take it
    expect(select('Role: ベン').value).toBe('admin');
  });
  test('a role that cannot be given is off, but not for the one who has it', async () => {
    await show({ onRole: () => undefined });
    const isOff = (name: string) =>
      select(name).querySelector<HTMLOptionElement>('[value="owner"]')?.disabled;
    expect(isOff('Role: ベン')).toBe(true);
    expect(isOff('Role: Ada Lovelace')).toBe(false);
  });
  test('a role that is not in the list is still shown', async () => {
    await show({ members: [{ id: 'x', name: 'X', role: 'robot' }], onRole: () => undefined });
    expect(select('Role: X').value).toBe('robot');
  });
  test('the last owner keeps the role, and the app hears of it', async () => {
    const actions = mock((_member: Member, isLast: boolean) =>
      isLast ? null : jsx(MenuItem, { title: 'Remove' }),
    );
    await show({ keepOne: 'owner', onRole: () => undefined, actions });
    expect(all('[aria-label="Role: Ada Lovelace"]')).toEqual([]);
    expect(rows()[0]).toContain('The only one with the role Owner. Give it to someone else first.');
    expect(all('[aria-label="Actions: Ada Lovelace"]')).toEqual([]);
    expect(named('Actions: ベン').tagName).toBe('SUMMARY');
  });
  test('with a second owner either can be changed, unless that one cannot get in', async () => {
    const second: Member = { id: 'dee', name: 'Dee', role: 'owner' };
    const own = { keepOne: 'owner', onRole: () => undefined };
    await show({ ...own, members: [...MEMBERS, second] });
    expect(all('select')).toHaveLength(4);
    await show({ ...own, members: [...MEMBERS, { ...second, inactive: true }] });
    expect(all('[aria-label="Role: Ada Lovelace"]')).toEqual([]);
    expect(select('Role: Dee').value).toBe('owner');
  });
  test('with only a part of the members it does not guess who is the last', async () => {
    const own = { keepOne: 'owner', onRole: () => undefined };
    await show({ ...own, onLoadMore: () => undefined });
    expect(all('select')).toHaveLength(3);
    await show({
      ...own,
      onLoadMore: () => undefined,
      members: [{ id: 'ada', name: 'Ada', role: 'owner', fixed: 'Ask support' }],
    });
    expect(rows()[0]).toContain('Ask support');
    expect(all('select')).toEqual([]);
  });
  test('finds by name and address, whatever the letters, and by role', async () => {
    await show({ search: true, empty: 'Nobody yet' });
    await search('LOVE ada@');
    expect(rows()).toHaveLength(1);
    expect(all('[role="status"]').map((el) => el.textContent)).toContain('1 result');
    await search('べん');
    expect(rows()[0]).toContain('ベン');
    await choose('Role', 'viewer');
    expect(rows()).toEqual([]);
    expect(one('p').textContent).toBe('No results');
    await search('');
    expect(rows()).toHaveLength(1);
    await choose('Role', '');
    expect(rows()).toHaveLength(3);
  });
  test('leaves the search to a server, and shows what it found', async () => {
    const onSearch = mock((_search: MemberSearch): void => undefined);
    await show({ onSearch });
    await search('zoe');
    await choose('Role', 'admin');
    expect(onSearch.mock.calls).toEqual([
      [{ text: 'zoe', role: undefined }],
      [{ text: 'zoe', role: 'admin' }],
    ]);
    expect(rows()).toHaveLength(3);
  });
  test('nothing in a row can be pressed while it is saved', async () => {
    const [first] = MEMBERS;
    if (first === undefined) return;
    await show({ members: [{ ...first, busy: true }], onRole: () => undefined });
    expect(all('[aria-busy="true"]')).toHaveLength(1);
  });
  test('the focus goes on to the row beside the one that is taken out', async () => {
    const own = { actions: () => jsx(MenuItem, { title: 'Remove' }) };
    await show(own);
    named('Actions: Cy Young').focus();
    await show({ ...own, members: MEMBERS.slice(0, 2) });
    expect(document.activeElement?.closest('li')?.textContent).toContain('ベン');
  });
});

describe('the invitations', () => {
  const NOW = '2026-12-26T09:00:00Z';
  const INVITATIONS = [
    {
      id: 'a',
      email: 'ada@x.io',
      role: 'admin',
      sent: '2026-12-24T09:00:00Z',
      expires: '2026-12-31T09:00:00Z',
    },
    { id: 'b', email: 'ben@x.io', role: 'gone', expires: NOW },
  ];
  const show = async (props: Partial<InvitationListProps> = {}) => {
    const given = { label: 'Invitations', invitations: INVITATIONS, roles: ROLES, now: NOW };
    draw(ui.InvitationList, { ...given, ...props });
    await flush();
  };

  test('says the role, when it was sent, and whether it still works', async () => {
    await show();
    expect(rows()[0]).toBe('ada@x.ioAdminInvited 2 days agoExpires in 5 days');
    expect(rows()[1]).toBe('ben@x.ioExpiredgone');
    expect(all('button')).toEqual([]);
  });
  test('its buttons say whom they are for', async () => {
    const [onResend, onRevoke] = [
      mock((_one: Invitation): void => undefined),
      mock((_one: Invitation): void => undefined),
    ];
    await show({ onResend, onRevoke });
    named('Send again: ben@x.io').click();
    named('Take back: ada@x.io').click();
    expect(onResend.mock.calls.map(([{ id }]) => id)).toEqual(['b']);
    expect(onRevoke.mock.calls.map(([{ id }]) => id)).toEqual(['a']);
  });
  test('by the clock of the browser, which a server does not know', async () => {
    draw(ui.InvitationList, {
      label: 'Invitations',
      roles: ROLES,
      invitations: [
        { id: 'a', email: 'a@x.io', role: 'admin', expires: Date.now() - 1000 },
        { id: 'b', email: 'b@x.io', role: 'admin', expires: Date.now() + 90_000_000 },
      ],
    });
    // An effect reads the clock, which comes later on a busy computer
    await flush(60);
    expect(rows()[0]).toContain('Expired');
    expect(rows()[1]).toContain('Expires tomorrow');
  });
});
