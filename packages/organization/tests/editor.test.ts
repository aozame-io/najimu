/** The departments with their people: the data, the editor, and the field that chooses out of them. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/dom';
import { all, clear, draw, named, one } from '../../../tests/stage';
import type { OrgChange, OrgData, OrgEditorProps, OrgSelectProps } from '../src/index';

setupDom();
const ui = await import('../src/index');
const data = await import('../src/orgData');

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

describe('the data', () => {
  test('two lists become a tree, with the people below counted too', () => {
    expect(ui.orgUnits(ORG)).toEqual([
      {
        id: 'top',
        title: 'Harbor',
        count: 3,
        children: [
          {
            id: 'sales',
            title: 'Sales',
            count: 2,
            children: [{ id: 'shops', title: 'Shops', count: 1 }],
          },
          { id: 'money', title: 'Finance', count: 0 },
        ],
      },
    ]);
  });
  test('a department shows once, also with a parent that is not there or a circle', () => {
    const units = [
      { id: 'a', name: 'A', parent: 'b' },
      { id: 'b', name: 'B', parent: 'a' },
      { id: 'c', name: 'C', parent: 'gone' },
      { id: 'd', name: 'D', parent: 'd' },
    ];
    expect(ui.orgUnits({ units, members: [] })).toEqual([
      { id: 'c', title: 'C', count: 0 },
      { id: 'a', title: 'A', count: 0, children: [{ id: 'b', title: 'B', count: 0 }] },
      { id: 'd', title: 'D', count: 0 },
    ]);
  });
  test('what is in a deleted department moves one level up', () => {
    const next = data.withoutUnit(ORG, 'sales');
    expect(next.units.find(({ id }) => id === 'shops')?.parent).toBe('top');
    expect(next.members.find(({ id }) => id === 'ben')?.unit).toBe('top');
    const none = data.withoutUnit(ORG, 'top');
    expect(none.units[0]).toEqual({ id: 'sales', name: 'Sales' });
    expect(none.members[0]).toEqual({ id: 'ada', name: 'Ada', title: 'Director' });
    // What the app holds is left alone
    expect(ORG.units).toHaveLength(4);
  });
  test('items for the lists: people with their place, departments with the way, each title once', () => {
    expect(ui.orgItems(ORG, 'person').map(({ description }) => description)).toEqual([
      'Harbor · Director',
      'Sales · Head',
      'Shops',
      undefined,
    ]);
    expect(ui.orgItems(ORG, 'unit').find(({ id }) => id === 'shops')).toMatchObject({
      title: 'Shops',
      description: 'Harbor / Sales',
    });
    const titles = ui.orgItems({ ...ORG, titles: ['Head', 'Trainee'] }, 'title');
    expect(titles.map(({ id }) => id)).toEqual(['Head', 'Trainee', 'Director']);
  });
});

const button = (text: string): HTMLElement => {
  // Of the dialog that is open, else of the page
  const buttons = [...all('dialog[open] button'), ...all('button')];
  const el = buttons.find(
    (item) => item.textContent === text || item.getAttribute('aria-label') === text,
  );
  if (el === undefined) throw new Error(`no button ${text}`);
  return el;
};
const press = async (el: HTMLElement): Promise<void> => {
  el.click();
  await flush(60);
};
const row = (id: string): HTMLElement => one(`[role="treeitem"][data-item="${id}"]`);
const type = async (el: HTMLElement, text: string): Promise<void> => {
  if (!(el instanceof HTMLInputElement)) throw new Error('no field');
  el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
};
const field = (label: string): HTMLElement => {
  const el = all('dialog[open] label').find((item) => item.textContent.startsWith(label));
  return one(`[id="${el?.getAttribute('for') ?? ''}"]`);
};

/** Opens the tree of a field as the browser does for its button. */
const openTree = async (label: string): Promise<HTMLElement> => {
  const popup = field(label).nextElementSibling;
  if (!(popup instanceof HTMLElement)) throw new Error('no popup');
  Object.assign(popup, { matches: () => true });
  popup.dispatchEvent(new Event('toggle'));
  await flush(60);
  return popup;
};
const place = async (label: string, id: string): Promise<void> => {
  const popup = await openTree(label);
  await press(popup.querySelector<HTMLElement>(`[data-item="${id}"]`) ?? field(label));
};

describe('the editor', () => {
  const show = async (props: Partial<OrgEditorProps> = {}) => {
    const onChange = mock((_value: OrgData, _change: OrgChange): void => undefined);
    draw(ui.OrgEditor, {
      label: 'Departments',
      defaultValue: ORG,
      createId: () => 'new',
      onChange,
      ...props,
    });
    await flush(60);
    return onChange;
  };
  const people = (): string[] =>
    all('[role="region"] li [class*="name"]').map((el) => el.textContent);

  test('shows the people of the chosen department, and those who are in none', async () => {
    await show();
    expect(people()).toEqual(['Ada']);
    await press(row('sales'));
    expect(people()).toEqual(['Ben']);
    await press(all('[role="treeitem"]').at(-1) ?? row('none'));
    expect(one('[role="region"]').getAttribute('aria-label')).toBe('No department');
    expect(people()).toEqual(['Dai']);
  });
  test('adds a department inside the chosen one, and goes there', async () => {
    const onChange = await show();
    await press(row('money'));
    await press(button('Add department'));
    await press(button('Add'));
    expect(onChange).not.toHaveBeenCalled();
    expect(one('dialog[open]').textContent).toContain('Give the department a name.');
    await type(field('Name'), '  Payroll ');
    await press(button('Add'));
    expect(onChange.mock.calls[0]?.[1]).toEqual({
      kind: 'added',
      unit: { id: 'new', name: 'Payroll', parent: 'money' },
    });
    expect(one('[role="region"]').getAttribute('aria-label')).toBe('Payroll');
    expect(row('new').getAttribute('aria-selected')).toBe('true');
  });
  test('names and moves a department, but not into itself', async () => {
    const onChange = await show();
    await press(row('sales'));
    await press(button('Edit department'));
    await type(field('Name'), 'Selling');
    const popup = await openTree('Inside');
    const top = popup.querySelector<HTMLElement>('[data-item="top"]');
    top?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flush(60);
    expect(popup.querySelector('[data-item="money"]')).not.toBeNull();
    expect(popup.querySelector('[data-item="sales"]')).toBeNull();
    await place('Inside', '');
    await press(button('Save'));
    expect(onChange.mock.calls[0]?.[1]).toEqual({
      kind: 'edited',
      unit: { id: 'sales', name: 'Selling' },
    });
  });
  test('deletes only after a question that says where all go', async () => {
    const onChange = await show();
    await press(row('sales'));
    await press(button('Delete department'));
    expect(onChange).not.toHaveBeenCalled();
    expect(one('dialog[open]').textContent).toContain('move to “Harbor”');
    await press(button('Delete'));
    expect(onChange.mock.calls[0]?.[1]).toMatchObject({ kind: 'removed', unit: { id: 'sales' } });
    expect(people()).toEqual(['Ada', 'Ben']);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  test('gives a person another department, and says so', async () => {
    const onChange = await show();
    await press(button('Edit Ada'));
    await place('Department', '');
    await press(button('Save'));
    expect(onChange.mock.calls[0]?.[1]).toEqual({
      kind: 'members',
      members: [{ id: 'ada', name: 'Ada', title: 'Director' }],
    });
    expect(all('[role="status"]').map((el) => el.textContent)).toContain('Ada: No department');
  });
  test('says nothing when nothing changed', async () => {
    const onChange = await show();
    await press(button('Edit Ada'));
    await press(button('Save'));
    await press(button('Edit department'));
    await press(button('Save'));
    expect(onChange).not.toHaveBeenCalled();
    expect(all('dialog[open]')).toHaveLength(0);
  });
  test('shows the value of the app, and has no buttons for those who only look', async () => {
    await show({ value: { units: [{ id: 'x', name: 'Own' }], members: [] }, readOnly: true });
    expect(one('[role="region"]').getAttribute('aria-label')).toBe('Own');
    expect(all('button')).toHaveLength(0);
    await show({ value: { units: [], members: [] }, readOnly: true });
    expect(one('[role="group"]').textContent).toContain('No departments yet.');
  });
});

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
