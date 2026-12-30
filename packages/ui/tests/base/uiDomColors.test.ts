/** The colors of `@najimu/ui/dom`: what they do. Their HTML is in uiDomSame.test.ts. */
import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';

setupDom();

const { colorField, colorInput, colorSample, colorSwatches, h, setColor } =
  await import('../../src/dom/index');

const put = <El extends HTMLElement>(el: El): El => {
  document.body.append(el);
  return el;
};
const find = <El extends HTMLElement>(kind: new () => El, selector: string): El => {
  const el = document.querySelector(selector);
  if (!(el instanceof kind)) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];
const press = (key: string): void => {
  document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
};
const type = (field: HTMLInputElement, text: string): void => {
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('colors', () => {
  const swatches = [
    { value: '#ff0000', title: 'Red' },
    { value: 'rgb(0 255 0)', title: 'Green' },
    { value: 'tomato', title: 'Tomato' },
  ];
  const checked = (): string[] => all('[aria-checked="true"]').map((el) => el.title);

  test('what is typed is told as a code when it is a whole color', () => {
    const onChange = mock<(value: string) => void>();
    put(colorInput({ label: 'Color code', value: '#112233', onChange }));
    const field = find(HTMLInputElement, 'input');
    type(field, '#abc');
    type(field, '#abcd');
    expect(onChange).not.toHaveBeenCalled();
    type(field, '#abcdef');
    type(field, 'rgb(171 205 239)');
    expect(onChange.mock.calls).toEqual([['#abcdef']]);
    type(field, '#fff');
    field.dispatchEvent(new Event('blur'));
    expect([onChange.mock.lastCall, field.value]).toEqual([['#ffffff'], '#ffffff']);
  });

  test('what is no color is marked, and the one from before comes back', () => {
    const onChange = mock<(value: string) => void>();
    put(colorInput({ label: 'Color code', value: '#112233', format: 'rgb', onChange }));
    const field = find(HTMLInputElement, 'input');
    expect(field.value).toBe('rgb(17 34 51)');
    type(field, 'nothing');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    field.dispatchEvent(new Event('blur'));
    expect([field.value, field.hasAttribute('aria-invalid')]).toEqual(['rgb(17 34 51)', false]);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('without a color the field is empty, and a name that it cannot read stays as it is', () => {
    const written = (value?: string): string | undefined =>
      colorInput({ label: 'Color code', value, onChange: () => undefined }).querySelector('input')
        ?.value;
    expect([written(), written('tomato')]).toEqual(['', 'tomato']);
  });

  test('the swatches take a press and the arrows, and mark what was taken', () => {
    const onChange = mock<(value: string) => void>();
    put(colorSwatches({ label: 'Brand', swatches, value: '#00ff00', onChange }));
    expect(checked()).toEqual(['Green']);
    find(HTMLElement, '[title="Red"]').click();
    find(HTMLElement, '[title="Red"]').focus();
    press('ArrowLeft');
    expect([checked(), document.activeElement?.getAttribute('title')]).toEqual([
      ['Tomato'],
      'Tomato',
    ]);
    press('a');
    find(HTMLElement, '[title="Tomato"]').click();
    expect(onChange.mock.calls.flat()).toEqual(['#ff0000', 'tomato']);
    expect(all('[role="radio"]').map((el) => el.tabIndex)).toEqual([-1, -1, 0]);
    expect(all('svg')).toHaveLength(1);
  });

  test('a sample says its color, or what it is given to say', () => {
    const onlyCode = colorSample({ value: 'rgb(255 0 0)' });
    const both = colorSample({ value: '#ff0000', before: '#00ff00', label: 'New color' });
    expect([onlyCode.getAttribute('aria-label'), onlyCode.childElementCount]).toEqual([
      '#ff0000',
      1,
    ]);
    expect([both.getAttribute('aria-label'), both.childElementCount]).toEqual(['New color', 2]);
  });

  test('in the whole field each part shows what was chosen in another', () => {
    const onChange = mock<(value: string) => void>();
    put(
      colorField({
        id: 'color',
        label: 'Label color',
        pickerLabel: 'Pick the label color',
        swatches,
        value: '#11223380',
        onChange,
      }),
    );
    const picker = find(HTMLInputElement, '[type="color"]');
    const field = find(HTMLInputElement, '#color');
    expect([picker.value, field.value, checked()]).toEqual(['#112233', '#11223380', []]);
    // The picker knows nothing of what shows through: that stays
    type(picker, '#445566');
    expect(field.value).toBe('#44556680');
    type(field, '#ff0000');
    expect([picker.value, checked()]).toEqual(['#ff0000', ['Red']]);
    find(HTMLElement, '[title="Green"]').click();
    expect([picker.value, field.value]).toEqual(['#00ff00', '#00ff00']);
    expect(onChange.mock.calls.flat()).toEqual(['#44556680', '#ff0000', '#00ff00']);
  });

  test('another color can be shown later, and that is not told', () => {
    const onChange = mock<(value: string) => void>();
    const field = put(
      colorField({ label: 'Color', pickerLabel: 'Pick', swatches, value: '#ff0000', onChange }),
    );
    const seen = (): unknown[] => [
      find(HTMLInputElement, '[type="color"]').value,
      find(HTMLInputElement, '[aria-label="Color"] input:not([type="color"])').value,
      checked(),
    ];
    setColor(field, 'rgb(0 255 0)');
    expect(seen()).toEqual(['#00ff00', '#00ff00', ['Green']]);
    setColor(field, undefined);
    expect(seen()).toEqual(['#000000', '', []]);
    const alone = colorSwatches({ label: 'Alone', swatches, onChange });
    field.replaceWith(alone);
    setColor(alone, 'tomato');
    expect(checked()).toEqual(['Tomato']);
    expect(onChange).not.toHaveBeenCalled();
    // An element that is no color part is left as it is
    setColor(h('p'), '#ff0000');
  });

  test('an app that gives back what it was told does not change what is being typed', () => {
    const input = put(colorInput({ label: 'Color', onChange: (value) => setColor(input, value) }));
    const field = find(HTMLInputElement, 'input');
    type(field, 'rgb(171 205 239)');
    expect(field.value).toBe('rgb(171 205 239)');
    setColor(input, '#112233');
    expect(field.value).toBe('#112233');
  });

  describe('as CSS', () => {
    // happy-dom takes everything for a color. In stories a browser reads them
    const COLORS =
      /^(?:#(?:[\da-f]{3}|[\da-f]{6})|tomato|transparent|(?:rgb|var|color-mix)\(.+\))$/iu;
    const withColors = (): { [Symbol.dispose]: () => void } => {
      // happy-dom makes a new `CSS` each time it is read
      const happy = Object.getPrototypeOf(CSS) as typeof CSS;
      const supports = spyOn(happy, 'supports').mockImplementation((...given: string[]) =>
        COLORS.test(given.at(-1) ?? ''),
      );
      return { [Symbol.dispose]: () => supports.mockRestore() };
    };
    const typed = (value: string | undefined, onChange: (value: string) => void) => {
      put(colorInput({ label: 'Color', value, format: 'css', onChange }));
      const field = find(HTMLInputElement, 'input');
      return { field, blur: () => field.dispatchEvent(new Event('blur')) };
    };

    test('every color is taken and told as it was typed', () => {
      using _ = withColors();
      const onChange = mock<(value: string) => void>();
      const { field, blur } = typed('rgb(255 99 71)', onChange);
      expect(field.value).toBe('rgb(255 99 71)');
      const colors = ['tomato', 'transparent', 'var(--brand)', 'color-mix(in srgb, red, blue)'];
      colors.forEach((color) => type(field, ` ${color} `));
      type(field, '#f00');
      blur();
      expect(onChange.mock.calls.flat()).toEqual([...colors, '#f00']);
      expect(field.value).toBe('#f00');
    });

    test('an empty field is no color, once it is left', () => {
      using _ = withColors();
      const onChange = mock<(value: string) => void>();
      const { field, blur } = typed('tomato', onChange);
      type(field, '');
      expect([field.hasAttribute('aria-invalid'), onChange.mock.calls.length]).toEqual([false, 0]);
      blur();
      expect(onChange.mock.calls).toEqual([['']]);
      type(field, '');
      blur();
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    test('what is no color is marked, also a word that CSS has for every property', () => {
      const onChange = mock<(value: string) => void>();
      const { field, blur } = typed('tomato', onChange);
      ['inherit', 'unset', 'revert-layer'].forEach((word) => {
        type(field, word);
        expect(field.getAttribute('aria-invalid')).toBe('true');
      });
      blur();
      expect([field.value, onChange.mock.calls.length]).toEqual(['tomato', 0]);
    });

    test('as text, a word that is no color is told when the field is left, and is not marked', () => {
      using _ = withColors();
      const onChange = mock<(value: string) => void>();
      const group = put(
        colorField({
          label: 'C',
          pickerLabel: 'P',
          swatches: [{ value: 'tomato', title: 'Tomato' }],
          format: 'text',
          value: 'inherit',
          onChange,
        }),
      );
      const field = find(HTMLInputElement, 'span > input');
      const picker = find(HTMLInputElement, '[type="color"]');
      expect([field.value, picker.classList.contains('is-unknown')]).toEqual(['inherit', true]);
      type(field, 'prim');
      type(field, ' primary ');
      expect([field.hasAttribute('aria-invalid'), onChange.mock.calls.length]).toEqual([false, 0]);
      field.dispatchEvent(new Event('blur'));
      expect([field.value, onChange.mock.calls]).toEqual(['primary', [['primary']]]);
      // A color is told at once, as with `css`
      type(field, 'tomato');
      expect([onChange.mock.lastCall, checked()]).toEqual([['tomato'], ['Tomato']]);
      setColor(group, 'unset');
      expect([field.value, checked()]).toEqual(['unset', []]);
      type(field, '');
      field.dispatchEvent(new Event('blur'));
      expect(onChange.mock.lastCall).toEqual(['']);
    });

    test('the swatches tell a color as it is written in them', () => {
      using _ = withColors();
      const onChange = mock<(value: string) => void>();
      const short = [
        { value: '#f00', title: 'Red' },
        { value: 'rgb(0 255 0)', title: 'Green' },
      ];
      put(colorField({ label: 'C', pickerLabel: 'P', swatches: short, format: 'css', onChange }));
      const field = find(HTMLInputElement, 'span > input');
      find(HTMLElement, '[title="Red"]').click();
      expect([field.value, checked()]).toEqual(['#f00', ['Red']]);
      find(HTMLElement, '[title="Green"]').click();
      expect(find(HTMLInputElement, '[type="color"]').value).toBe('#00ff00');
      expect(onChange.mock.calls.flat()).toEqual(['#f00', 'rgb(0 255 0)']);
    });

    test('the picker says when it cannot show a color, and what is picked can be seen', () => {
      using _ = withColors();
      const onChange = mock<(value: string) => void>();
      const field = put(
        colorField({ label: 'C', pickerLabel: 'P', format: 'css', value: 'var(--a)', onChange }),
      );
      const picker = find(HTMLInputElement, '[type="color"]');
      expect(picker.classList.contains('is-unknown')).toBe(true);
      type(picker, '#445566');
      expect(picker.classList.contains('is-unknown')).toBe(false);
      setColor(field, 'rgb(0 0 0 / 0)');
      type(picker, '#445567');
      setColor(field, '#11223380');
      type(picker, '#445568');
      expect(onChange.mock.calls.flat()).toEqual(['#445566', '#445567', '#44556880']);
    });
  });

  test('without colors to take there is no empty group', () => {
    put(colorField({ label: 'Color', pickerLabel: 'Pick', onChange: () => undefined }));
    expect(all('[role="radiogroup"]')).toEqual([]);
    expect(find(HTMLInputElement, '[type="color"]').value).toBe('#000000');
  });
});
