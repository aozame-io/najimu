/** What the controls that choose hold: ids, also of what their list does not have. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { ITEMS } from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../../tests/support/stage';
import type { ListItem } from '../../src/jsx/index';

setupDom();
const ui = await import('../../src/jsx/index');
afterEach(clear);

const ROME: ListItem = { id: 'rome', title: 'Rome' };
const shown = (): string => (named('Place') as HTMLInputElement).value;
const place = { 'aria-label': 'Place', items: ITEMS };

describe('a ComboBox', () => {
  test('shows the item of the id, and none for no id', () => {
    draw(ui.ComboBox, { ...place, value: 'fr' });
    expect(shown()).toBe('France');
    draw(ui.ComboBox, { ...place, value: '' });
    expect(shown()).toBe('');
  });
  test('takes the name of what its list does not have from `chosenItem`', () => {
    const remote = { ...place, items: [], value: 'rome' };
    draw(ui.ComboBox, { ...remote, chosenItem: ROME });
    expect(shown()).toBe('Rome');
  });
  test('without it says the id, and nothing while the list is on its way', () => {
    const remote = { ...place, items: [], value: 'rome' };
    draw(ui.ComboBox, { ...remote, loading: true });
    expect(shown()).toBe('');
    draw(ui.ComboBox, { ...remote, loading: false });
    expect(shown()).toBe('rome');
  });
  test('still knows the name when the next search finds others', () => {
    draw(ui.ComboBox, { ...place, items: [ROME], value: 'rome' });
    draw(ui.ComboBox, { ...place, items: ITEMS, value: 'rome' });
    expect(shown()).toBe('Rome');
  });
});

test('a MultiSelect tells the ids, and only items that it knows', () => {
  const onChange = mock((_ids: string[], _items: ListItem[]): void => undefined);
  const props = { ...place, value: ['rome', 'unknown', 'fr'], chosenItems: [ROME], onChange };
  draw(ui.MultiSelect, props);
  one('button[aria-label="Remove France"]').click();
  expect(onChange).toHaveBeenLastCalledWith(['rome', 'unknown'], [ROME]);
});

describe('a ListBox', () => {
  const list = { label: 'Places', items: ITEMS };
  const chosen = (): string[] => all('[aria-selected="true"]').map((el) => el.textContent);
  test('holds one id', async () => {
    const onChange = mock((_id: string): void => undefined);
    draw(ui.ListBox, { ...list, defaultValue: 'ja', name: 'place', onChange });
    expect(chosen()).toEqual(['Japan']);
    all('[role="option"]').at(-1)?.click();
    await flush();
    expect(onChange.mock.calls).toEqual([['fr']]);
    expect(chosen()).toEqual(['France']);
  });
  test('with `multiple` it holds several', () => {
    const onChange = mock((_ids: string[]): void => undefined);
    draw(ui.ListBox, { ...list, multiple: true as const, value: ['ja'], onChange });
    all('[role="option"]').at(-1)?.click();
    expect(onChange.mock.calls).toEqual([[['ja', 'fr']]]);
  });
});

test('a RichSelect keeps the type of its ids', () => {
  type Plan = 'free' | 'team';
  const setPlan = mock((_plan: Plan): void => undefined);
  const plans: { id: Plan; title: string }[] = [
    { id: 'free', title: 'Free' },
    { id: 'team', title: 'Team' },
  ];
  const value: Plan = 'free';
  draw(ui.RichSelect<Plan>, { 'aria-label': 'Plan', items: plans, value, onChange: setPlan });
  expect(named('Plan').textContent).toContain('Free');
});

test('a Slider can be named without a field around it', () => {
  draw(ui.Slider, { label: 'Volume' });
  expect(one('input').getAttribute('aria-label')).toBe('Volume');
});
