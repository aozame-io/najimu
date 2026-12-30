/** What narrows a list outside of a table, and the field that suggests what to search for. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import {
  get,
  input,
  open,
  press,
  standInForPopovers,
  titles,
  type,
} from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';
import type { FilterField, Filters, ListItem } from '../../src/jsx/index';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const { filterText } = await import('../../src/jsx/table/filterText');
const { enFilter } = await import('../../src/jsx/words/wordsFilter');
const ui = await import('../../src/jsx/index');

beforeEach(standInForPopovers);
afterEach(() => render(null, document.body));
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(60);
};
const button = (name: string): HTMLElement => {
  const found = [...document.querySelectorAll('button')].find(
    (el) => (el.getAttribute('aria-label') ?? el.textContent) === name,
  );
  if (found === undefined) throw new Error(`no button ${name}`);
  return found;
};
const pressed = async (name: string): Promise<void> => {
  button(name).click();
  await flush(60);
};
/** Opens the panel of a field, as the browser would for its button. */
const openPanel = async (name: string): Promise<HTMLElement> => {
  const panel = get(`[id="${button(name).getAttribute('commandfor') ?? ''}"]`);
  panel.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState: 'open' }));
  await flush(60);
  return panel;
};

const FIELDS: FilterField[] = [
  {
    id: 'status',
    title: 'Status',
    filter: [
      { id: 'open', title: 'Open', count: 3 },
      { id: 'done', title: 'Done' },
    ],
  },
  { id: 'price', title: 'Price', filter: 'number' },
  { id: 'made', title: 'Made', filter: 'date' },
  { id: 'name', title: 'Name', filter: 'text' },
];

describe('FilterBar', () => {
  test('a tick goes on, shows below, and is taken away again', async () => {
    const onFilter = mock<(filters: Filters) => void>();
    await draw(jsx(ui.FilterBar, { fields: FIELDS, onFilter, count: 5 }));
    expect(get('[role="status"]').textContent).toBe('5 results');
    const panel = await openPanel('Filter by Status');
    expect([...panel.querySelectorAll('label')].map((el) => el.textContent)).toEqual([
      'Open 3',
      'Done',
    ]);
    panel.querySelector('input')?.click();
    await flush(60);
    expect(onFilter.mock.calls).toEqual([[{ status: { values: ['open'] } }]]);
    expect(get('ul').textContent).toBe('Status: Open');
    expect(button('Filtered by Status')).toBeDefined();
    panel.querySelector('input')?.click();
    await flush(60);
    // An empty filter is none
    expect(onFilter.mock.calls.at(-1)).toEqual([{}]);
    expect(document.querySelector('ul')).toBeNull();
  });

  test('each is taken away by itself, and all at once; filters that are not shown stay', async () => {
    const onFilter = mock<(filters: Filters) => void>();
    const defaultFilters: Filters = {
      status: { values: ['open'] },
      price: { min: 10 },
      owner: { values: ['me'] },
    };
    await draw(jsx(ui.FilterBar, { fields: FIELDS, defaultFilters, onFilter }));
    expect(button('Filters (2)')).toBeDefined();
    await pressed('Remove Price: ≥ 10');
    const { price: _gone, ...others } = defaultFilters;
    expect(onFilter.mock.calls).toEqual([[others]]);
    await pressed('Clear filters');
    expect(onFilter.mock.calls.at(-1)).toEqual([{ owner: { values: ['me'] } }]);
    expect(button('Filters')).toBeDefined();
  });

  test('where the app keeps the filters, they change only with it', async () => {
    const onFilter = mock();
    const filters: Filters = { name: { text: ' tea ' } };
    await draw(jsx(ui.FilterBar, { fields: FIELDS, filters, onFilter }));
    await pressed('Remove Name: “tea”');
    expect(onFilter.mock.calls).toEqual([[{}]]);
    expect(get('ul').textContent).toBe('Name: “tea”');
  });

  test('the sheet of a narrow place has all fields, drawn when it opens', async () => {
    const onFilter = mock();
    await draw(jsx(ui.FilterBar, { fields: FIELDS, onFilter, count: 12 }));
    expect(document.querySelector('dialog fieldset')).toBeNull();
    await pressed('Filters');
    expect((get('dialog') as HTMLDialogElement).open).toBe(true);
    expect([...document.querySelectorAll('dialog legend')].map((el) => el.textContent)).toEqual([
      'Status',
      'Price',
      'Made',
      'Name',
    ]);
    get('dialog input[type="checkbox"]').click();
    await flush(60);
    expect(onFilter).toHaveBeenCalledTimes(1);
    await pressed('Show 12 results');
    expect((get('dialog') as HTMLDialogElement).open).toBe(false);
  });

  test('a long list of choices has a field to find one, and keeps what is ticked', async () => {
    const onFilter = mock<(filters: Filters) => void>();
    const filter = Array.from({ length: 12 }, (_, n) => ({ id: `t${n}`, title: `Tag ${n}` }));
    await draw(
      jsx(ui.FilterBar, {
        fields: [{ id: 'tag', title: 'Tag', filter }],
        defaultFilters: { tag: { values: ['t3'] } },
        onFilter,
      }),
    );
    const panel = await openPanel('Filtered by Tag');
    const find = panel.querySelector<HTMLInputElement>('input[type="search"]');
    if (find === null) throw new Error('no field');
    find.value = 'tag 11';
    find.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(60);
    expect([...panel.querySelectorAll('label')].map((el) => el.textContent)).toEqual(['Tag 11']);
    panel.querySelector<HTMLElement>('input[type="checkbox"]')?.click();
    await flush(60);
    expect(onFilter.mock.calls).toEqual([[{ tag: { values: ['t3', 't11'] } }]]);
  });

  test('what a filter asks for, in words', () => {
    const say = (id: string, filter: Filters[string]): string => {
      const field = FIELDS.find((one) => one.id === id);
      return field === undefined ? '' : filterText(field, filter, enFilter, 'en-US');
    };
    expect(say('status', { values: ['done', 'gone'] })).toBe('Done, gone');
    expect(say('price', { min: 1000, max: 2000.5 })).toBe('1,000 – 2,000.5');
    expect(say('price', { max: 5 })).toBe('≤ 5');
    expect(say('price', { min: 5, max: 5 })).toBe('5');
    expect(say('made', { from: '2026-12-01', to: '2026-12-24' })).toBe(
      'Dec 1, 2026 – Dec 24, 2026',
    );
    expect(say('made', { from: '2026-12-01' })).toBe('From Dec 1, 2026');
    expect(say('made', { to: '2026-12-24' })).toBe('Until Dec 24, 2026');
    expect(say('made', { from: '2026-12-24', to: '2026-12-24' })).toBe('Dec 24, 2026');
    expect(say('made', { from: 'soon' })).toBe('From soon');
  });
});

describe('SearchBox', () => {
  const ITEMS: ListItem[] = [
    { id: 'a', title: 'Green tea' },
    { id: 'b', title: 'Black tea' },
    { id: 'c', title: 'Coffee' },
  ];
  const PROPS = { 'aria-label': 'Search', items: ITEMS };

  test('Enter searches for the words, in the list or not', async () => {
    const [onSubmit, onChange] = [mock(), mock()];
    await draw(jsx(ui.SearchBox, { ...PROPS, onSubmit, onChange }));
    await type('tea');
    expect(titles()).toEqual(['Green tea', 'Black tea']);
    expect(get('[role="status"]').textContent).toBe('2 results');
    await press(input(), 'Enter');
    expect(onSubmit.mock.calls).toEqual([['tea']]);
    expect(open.size).toBe(0);
    expect(input().value).toBe('tea');
    await type('juice');
    // Nothing to suggest is no news: these words can be searched for all the same
    expect(open.size).toBe(0);
    expect(input().getAttribute('aria-expanded')).toBe('false');
    await press(input(), 'Enter');
    expect(onSubmit.mock.calls.at(-1)).toEqual(['juice']);
    expect(onChange.mock.calls).toEqual([['tea'], ['juice']]);
    await type('  ');
    await press(input(), 'Enter');
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  test('a suggestion is searched for, or goes to onChoose', async () => {
    const onSubmit = mock();
    await draw(jsx(ui.SearchBox, { ...PROPS, onSubmit }));
    await type('te');
    await press(input(), 'ArrowDown', 'ArrowDown', 'Enter');
    expect(onSubmit.mock.calls).toEqual([['Black tea']]);
    expect(input().value).toBe('Black tea');
    render(null, document.body);
    const onChoose = mock();
    await draw(jsx(ui.SearchBox, { ...PROPS, onSubmit, onChoose }));
    await type('cof');
    get('[role="option"]').click();
    await flush(60);
    expect(onChoose.mock.calls).toEqual([[ITEMS[2]]]);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test('Escape closes the list first, then takes the words away', async () => {
    const onChange = mock();
    await draw(jsx(ui.SearchBox, { ...PROPS, defaultValue: 'tea', onChange }));
    await press(input(), 'ArrowDown');
    expect(open.size).toBe(1);
    await press(input(), 'Escape');
    expect(open.size).toBe(0);
    expect(input().value).toBe('tea');
    await press(input(), 'Escape');
    expect(input().value).toBe('');
    expect(onChange.mock.calls).toEqual([['']]);
  });

  test('suggestions from elsewhere: as they are, with what is on its way', async () => {
    const onSearch = mock();
    await draw(jsx(ui.SearchBox, { ...PROPS, items: [], onSearch, loading: true, name: 'q' }));
    await type('x');
    expect(onSearch.mock.calls).toEqual([['x']]);
    expect(open.size).toBe(1);
    expect(get('[role="status"]').textContent).toBe('Loading');
    expect(input().name).toBe('q');
    await draw(jsx(ui.SearchBox, { ...PROPS, onSearch }));
    expect(titles()).toHaveLength(3);
  });

  test('the Enter of the input method searches for nothing', async () => {
    const onSubmit = mock();
    await draw(jsx(ui.SearchBox, { ...PROPS, onSubmit, defaultValue: 'お茶' }));
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    Object.defineProperty(enter, 'isComposing', { value: true });
    input().dispatchEvent(enter);
    await flush(60);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
