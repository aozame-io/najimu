/** The props of a field, as hono/jsx takes them: on a server and in the browser. */
import { afterEach, describe, expect, test } from 'bun:test';

import { useState } from 'hono/jsx';
import { createRoot } from 'hono/jsx/dom/client';
import { Fragment, jsx, jsxs } from 'hono/jsx/jsx-runtime';

import { flush, setupDom } from '../../../tests/support/dom';
import { fieldProps, NativeSelect, textAreaProps } from '../src/runtime.hono';

describe('on a server', () => {
  const html = (tag: string, props: Record<string, unknown>): string => String(jsx(tag, props));

  test('a field starts with what `defaultValue` and `defaultChecked` say', () => {
    expect(html('input', fieldProps({ defaultValue: 'Ren' }))).toBe('<input value="Ren"/>');
    expect(html('input', fieldProps({ defaultValue: 0 }))).toBe('<input value="0"/>');
    expect(html('input', fieldProps({ defaultChecked: true }))).toBe('<input checked=""/>');
    expect(html('input', fieldProps({ defaultChecked: false }))).toBe('<input/>');
  });

  test('`value` and `checked` win, also when they are empty', () => {
    expect(html('input', fieldProps({ value: '', defaultValue: 'Ren' }))).toBe('<input value=""/>');
    expect(html('input', fieldProps({ checked: false, defaultChecked: true }))).toBe('<input/>');
  });

  test('a field that is not read-only has no word of it', () => {
    expect(html('input', fieldProps({ readOnly: false }))).toBe('<input/>');
    expect(html('input', fieldProps({ readOnly: true }))).toContain('readOnly');
  });

  test('a longer text stands between the tags', () => {
    expect(html('textarea', textAreaProps({ value: 'a < b' }))).toEndWith('>a &lt; b</textarea>');
    expect(html('textarea', textAreaProps({ defaultValue: 'Hi' }))).toEndWith('>Hi</textarea>');
    expect(html('textarea', textAreaProps({}))).toBe('<textarea></textarea>');
  });
});

const DAYS = ['Mon', 'Tue', 'Wed'];
const options = () => DAYS.map((day) => jsx('option', { value: day, children: `${day}.` }, day));

describe('a list on a server', () => {
  const chosenIn = (props: Record<string, unknown>): string[] =>
    [...String(jsx(NativeSelect, props)).matchAll(/<option([^>]*)>([^<]*)/gu)].flatMap(
      ([, attributes = '', text = '']) => (/\bselected=""/u.test(attributes) ? [text] : []),
    );

  test('says which option is chosen, by `value` or `defaultValue`', () => {
    expect(chosenIn({ value: 'Tue', children: options() })).toEqual(['Tue.']);
    expect(chosenIn({ defaultValue: 'Wed', children: options() })).toEqual(['Wed.']);
    expect(chosenIn({ value: 'Tue', defaultValue: 'Wed', children: options() })).toEqual(['Tue.']);
    expect(chosenIn({ multiple: true, value: ['Mon', 'Wed'], children: options() })).toEqual([
      'Mon.',
      'Wed.',
    ]);
    expect(String(jsx(NativeSelect, { defaultValue: 'Tue', children: options() }))).toStartWith(
      '<select><option',
    );
  });

  test('finds it in a group and in a fragment, and by its text', () => {
    const group = jsx('optgroup', { label: 'Days', children: options() });
    expect(chosenIn({ value: 'Tue', children: [null, group] })).toEqual(['Tue.']);
    expect(chosenIn({ value: 'Tue', children: jsx(Fragment, { children: options() }) })).toEqual([
      'Tue.',
    ]);
    const plain = jsxs('option', { children: [90, ' days'] });
    expect(chosenIn({ value: '90 days', children: plain })).toEqual(['90 days']);
  });

  test('without either, leaves what the option says', () => {
    const own = jsx('option', { selected: true, children: 'B' });
    expect(chosenIn({ children: [jsx('option', { children: 'A' }), own] })).toEqual(['B']);
  });
});

describe('in the browser', () => {
  setupDom();
  afterEach(() => document.body.replaceChildren());

  test('what the user did stays when the page is drawn again', async () => {
    const again: { current: (n: number) => void } = { current: () => undefined };
    const Form = () => {
      const [count, setCount] = useState(0);
      // oxlint-disable-next-line react/immutability -- how the test draws it again
      again.current = setCount;
      return jsxs('form', {
        title: String(count),
        children: [
          jsx('input', fieldProps({ type: 'text', defaultValue: 'Ren' })),
          jsx('input', fieldProps({ type: 'checkbox', defaultChecked: true })),
          jsx('textarea', textAreaProps({ defaultValue: 'Hi' })),
          jsx(NativeSelect, { defaultValue: 'Tue', children: options() }),
        ],
      });
    };
    const box = document.createElement('div');
    document.body.append(box);
    const root = createRoot(box);
    root.render(jsx(Form, {}));
    await flush();
    const [text, check] = box.querySelectorAll('input');
    const area = box.querySelector('textarea');
    const list = box.querySelector('select');
    if (text === undefined || check === undefined || area === null || list === null)
      throw new Error('no fields');
    expect([text.value, check.checked, area.value, list.value]).toEqual(['Ren', true, 'Hi', 'Tue']);
    text.value = 'Aoi';
    check.checked = false;
    area.value = 'Bye';
    list.value = 'Wed';
    again.current(1);
    await flush();
    expect(box.querySelector('form')?.title).toBe('1');
    expect([text.value, check.checked, area.value, list.value]).toEqual([
      'Aoi',
      false,
      'Bye',
      'Wed',
    ]);
    root.unmount();
  });
});
