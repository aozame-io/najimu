/** The Enter key in the color fields of `@najimu/ui/dom`. What else they do is in uiDomColors.test.ts. */
import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';

setupDom();

const { colorInput } = await import('../../src/dom/index');

const inputOf = (): HTMLInputElement => {
  const el = document.querySelector('input');
  if (el === null) throw new Error('no field');
  return el;
};
const type = (field: HTMLInputElement, text: string): void => {
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};
/** Safari gives only the key code for the Enter that takes a Japanese word. */
const enter = (field: HTMLInputElement, sign?: 'isComposing' | 'keyCode'): KeyboardEvent => {
  const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  if (sign !== undefined)
    Object.defineProperty(e, sign, { value: sign === 'keyCode' ? 229 : true });
  field.dispatchEvent(e);
  return e;
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('Enter in a color field', () => {
  test('Enter tells what was typed before the form is sent, but not the Enter of a conversion', () => {
    // happy-dom takes every word for a color, and makes a new `CSS` each time it is read
    using _ = spyOn(Object.getPrototypeOf(CSS) as typeof CSS, 'supports').mockReturnValue(false);
    const onChange = mock<(value: string) => void>();
    document.body.append(colorInput({ label: 'C', format: 'text', value: 'inherit', onChange }));
    const field = inputOf();
    enter(field);
    type(field, ' primary ');
    enter(field, 'isComposing');
    enter(field, 'keyCode');
    expect([field.value, onChange.mock.calls.length]).toEqual([' primary ', 0]);
    // The browser still sends the form
    expect(enter(field).defaultPrevented).toBe(false);
    expect([field.value, onChange.mock.calls]).toEqual(['primary', [['primary']]]);
    enter(field);
    field.dispatchEvent(new Event('blur'));
    expect(onChange).toHaveBeenCalledTimes(1);
    type(field, '');
    enter(field);
    expect(onChange.mock.lastCall).toEqual(['']);
  });

  test('with Enter a short code is taken, and what is no color stays marked', () => {
    const onChange = mock<(value: string) => void>();
    document.body.append(colorInput({ label: 'C', value: '#112233', onChange }));
    const field = inputOf();
    field.focus();
    type(field, 'nothing');
    enter(field);
    expect([field.value, field.getAttribute('aria-invalid')]).toEqual(['nothing', 'true']);
    type(field, '#fff');
    enter(field);
    expect([field.value, onChange.mock.calls]).toEqual(['#ffffff', [['#ffffff']]]);
  });
});
