/** What the parts of `@najimu/ui/dom` do. What they look like is in uiDomSame.test.ts. */
import { afterEach, expect, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';

setupDom();

const {
  button,
  choice,
  choices,
  h,
  menuBody,
  menuDetails,
  selectField,
  setInvalid,
  setToolActive,
  switchField,
  textArea,
  textField,
  tool,
  toolMenu,
  valueOf,
} = await import('../../src/dom/index');

/** What an element says, in one order. */
const attributes = (el: Element): string[] =>
  [...el.attributes].map(({ name, value }) => `${name}=${value}`).toSorted();

afterEach(() => {
  document.body.replaceChildren();
});

test('fields take attributes and keep their class', () => {
  const text = textField({ value: 'a', 'aria-label': 'Name', class: 'own' });
  expect([text.type, text.value, text.className]).toEqual(['text', 'a', 'najimu-input own']);
  expect(textField({ type: 'number' }).type).toBe('number');
  expect(textArea({ code: true }).className).toBe('najimu-input is-code');
  const select = selectField({ 'aria-label': 'Size' }, h('option', { value: 's' }, 'S'));
  expect(select.options).toHaveLength(1);
});

test('an invalid field says so to screen readers too', () => {
  const field = textField({});
  setInvalid(field, true);
  expect(attributes(field)).toEqual(attributes(textField({ invalid: true })));
  setInvalid(field, false);
  expect(attributes(field)).toEqual(attributes(textField({})));
});

test('switches, choices and fields report what was picked', () => {
  const got: unknown[] = [];
  const onChange = (checked: boolean): void => void got.push(checked);
  const field = switchField({ checked: false, onChange }, 'On');
  const radio = choice({ type: 'radio', name: 'q', checked: false, onChange }, 'A');
  const group = choices({ inline: true, role: 'radiogroup', label: 'Q' }, radio);
  const text = textField({ value: 'b', onInput: (e) => void got.push(valueOf(e)) });
  document.body.append(field, group, text);
  field.querySelector('input')?.click();
  group.querySelector('input')?.click();
  text.dispatchEvent(new Event('input'));
  expect(got).toEqual([true, true, 'b']);
  expect(valueOf(new Event('input'))).toBe('');
});

test('a disabled menu of a bar does not open, and the others say what is ticked', () => {
  const got: unknown[] = [];
  const make = (disabled: boolean): HTMLDetailsElement =>
    toolMenu({
      icon: { svg: '<path d="M2 2h4"/>' },
      label: 'States',
      items: [{ id: 'hover', title: ':hover', checked: false }],
      onToggle: (id, checked) => void got.push([id, checked]),
      disabled,
    });
  const opens = (menu: HTMLElement): boolean =>
    menu.querySelector('summary')?.dispatchEvent(new Event('click', { cancelable: true })) ?? false;
  expect([opens(make(true)), opens(make(false))]).toEqual([false, true]);
  const menu = make(false);
  document.body.append(menu);
  menu.querySelector('input')?.click();
  expect(got).toEqual([['hover', true]]);
});

test('a menu closes with Escape, and the focus goes back to its button', () => {
  const summary = h('summary', null, 'More');
  const item = button({ role: 'menuitem' }, 'Copy');
  const menu = menuDetails({}, summary, menuBody({}, item));
  document.body.append(menu);
  menu.open = true;
  item.focus();
  item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect([menu.open, document.activeElement === summary]).toEqual([false, true]);
});

test('a tool is highlighted later as from the start', () => {
  const el = tool({});
  setToolActive(el, true);
  expect(attributes(el)).toEqual(attributes(tool({ active: true })));
  setToolActive(el, false);
  expect(attributes(el)).toEqual(attributes(tool({})));
});
