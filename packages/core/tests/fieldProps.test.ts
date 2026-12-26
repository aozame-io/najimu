/** The props of a field, as hono/jsx takes them: on a server and in the browser. */
import { afterEach, describe, expect, test } from 'bun:test';

import { useState } from 'hono/jsx';
import { createRoot } from 'hono/jsx/dom/client';
import { jsx, jsxs } from 'hono/jsx/jsx-runtime';

import { flush, setupDom } from '../../../tests/dom';
import { fieldProps, textAreaProps } from '../src/runtime.hono';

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
    if (text === undefined || check === undefined || area === null) throw new Error('no fields');
    expect([text.value, check.checked, area.value]).toEqual(['Ren', true, 'Hi']);
    text.value = 'Aoi';
    check.checked = false;
    area.value = 'Bye';
    again.current(1);
    await flush();
    expect(box.querySelector('form')?.title).toBe('1');
    expect([text.value, check.checked, area.value]).toEqual(['Aoi', false, 'Bye']);
    root.unmount();
  });
});
