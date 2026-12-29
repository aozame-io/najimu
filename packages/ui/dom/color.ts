/** A color to read, type and pick. The parts can stand alone; `colorField` has all of them in one row. */
import {
  formatColor,
  inkOn,
  isHalf,
  parseCode,
  parseColor,
  type ColorFormat,
} from '../src/colorSpaces';
import { codeOfCss, isCssColor } from '../src/cssColor';
import { h, toggleClass } from '../src/dom';
import { CHECK, drawIcon } from '../src/icons';
import { radioForKey } from '../src/keys';
import { codeOf, kept, type Change, type Part } from './colorShared';
import { setInvalid, textField } from './field';

import i from '../src/colorInput.module.css';
import p from '../src/colorParts.module.css';
import w from '../src/colorSwatches.module.css';

type InputProps = Change & {
  id?: string | undefined;
  name?: string | undefined;
  disabled?: boolean | undefined;
  placeholder?: string | undefined;
  [other: `aria-${string}` | `data-${string}`]: string | undefined;

  /** Its name for screen readers: `Color code`. */
  label: string;
  /**
   * How the color is written: `#5b5bd6`, `rgb(91 91 214)`, `hsl(240 60% 59.8%)`, `oklch(…)`. `css` takes
   * all that CSS takes for a color, such as `tomato`, `var(--brand)` and `color-mix(…)`, and none (`''`),
   * and leaves it as it was typed. `text` takes also what is no color, such as `inherit` or the name of a
   * token, and marks nothing as wrong: only for a value that may be something else than a color. Such a
   * word is told with Enter, or when the field is left.
   */
  format?: InputFormat;
};
type InputFormat = ColorFormat | 'css' | 'text';
/** Whether a color stays as it was typed. */
const isAsTyped = (format: InputFormat): boolean => format === 'css' || format === 'text';

/**
 * Whether the Enter takes a word of an input method (Japanese, Chinese, Korean). Safari no longer says
 * `isComposing` for it, but still gives it the key code of a conversion.
 */
const isConverting = (e: KeyboardEvent): boolean =>
  // oxlint-disable-next-line typescript/no-deprecated -- the only sign Safari gives for that Enter
  e.isComposing || e.keyCode === 229;

/** What was typed as the value it stands for, or nothing where it is no color. */
function readTyped(text: string, format: InputFormat): string | undefined {
  if (format === 'text') return text.trim();
  if (format !== 'css') return parseColor(text);
  return text.trim() === '' || isCssColor(text) ? text.trim() : parseCode(text);
}

function inputPart({ label, format = 'hex', value, onChange, ...attrs }: InputProps): Part {
  const valueFor = (next: string | undefined): string | undefined =>
    isAsTyped(format) ? (next ?? '') : codeOf(next);
  let now = valueFor(value);
  let isTyping = false;
  const write = (): void => {
    const isCode = now !== undefined && parseColor(now) !== undefined;
    field.value =
      isCode && format !== 'css' && format !== 'text'
        ? formatColor(now ?? '', format)
        : (now ?? '');
    setInvalid(field, false);
  };
  const take = (next: string): void => {
    if (next === now) return;
    now = next;
    onChange(next);
  };
  const field = textField({
    'aria-label': label,
    autocomplete: 'off',
    dir: 'ltr',
    ...attrs,
    class: i['text'],
  });
  field.addEventListener('input', () => {
    const next = readTyped(field.value, format);
    isTyping = true;
    setInvalid(field, next === undefined);
    // An empty field may be the start of another color, and a word that is no color the start of one
    if (next === undefined || next === '' || isHalf(field.value)) return;
    if (format !== 'text' || isCssColor(next)) take(next);
  });
  /** The typing is done. */
  const settle = (next: string | undefined): void => {
    isTyping = false;
    if (next !== undefined) take(next);
    write();
  };
  const read = (): string | undefined => (isTyping ? readTyped(field.value, format) : undefined);
  field.addEventListener('blur', () => settle(read()));
  field.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || isConverting(e)) return;
    // A form is sent only after this. What is no color stays, to be corrected
    const next = read();
    if (next !== undefined) settle(next);
  });
  write();
  return {
    el: h('span', { class: i['row'] }, field),
    show: (given) => {
      const next = valueFor(given);
      // An app that gives back what it was told does not change the text under the hands of who types
      if (isTyping && next === now) return;
      now = next;
      isTyping = false;
      write();
    },
  };
}

/**
 * The color as text, to read, copy and type. It takes every format, whichever it shows. What is no color
 * is marked, and the color from before comes back when the field is left, but for `format: 'text'`. Other
 * attributes go to the `<input>`.
 */
export const colorInput = (props: InputProps): HTMLElement => kept(inputPart(props));

/** A color with a name that is said and shown on hover: `{ value: '#0f7b4d', title: 'Green' }`. */
export type ColorSwatch = { value: string; title: string };
type SwatchesProps = Change & {
  /** What the colors are for, or what they are: `Brand colors`. */
  label: string;
  swatches: readonly ColorSwatch[];
  /** `css` tells a color as it is written in `swatches`, in place of its code. */
  format?: 'hex' | 'css';
};

function swatchesPart({ label, swatches, value, format = 'hex', onChange }: SwatchesProps): Part {
  let now = codeOf(value);
  const show = (next: string | undefined): void => {
    now = codeOf(next);
    const chosen = swatches.findIndex((swatch) => codeOf(swatch.value) === now);
    buttons.forEach((button, at) => {
      button.setAttribute('aria-checked', String(at === chosen));
      button.tabIndex = at === Math.max(chosen, 0) ? 0 : -1;
      button.firstElementChild?.replaceChildren(...(at === chosen ? [drawIcon(CHECK, 's')] : []));
    });
  };
  const take = (next: string | undefined): void => {
    const code = codeOf(next);
    if (code === undefined || code === now) return;
    show(code);
    onChange(format === 'css' && next !== undefined ? next : code);
  };
  const buttons = swatches.map((swatch) => {
    const color = h('span', { class: w['color'] });
    color.style.background = swatch.value;
    color.style.color = inkOn(codeOfCss(swatch.value) ?? '#ffffff');
    const button = h(
      'button',
      {
        class: w['swatch'],
        type: 'button',
        role: 'radio',
        title: swatch.title,
        'aria-label': swatch.title,
        onClick: () => take(swatch.value),
      },
      color,
    );
    button.addEventListener('keydown', (e) => {
      const next = radioForKey(e);
      if (next !== undefined) take(swatches[next]?.value);
    });
    return button;
  });
  show(value);
  return {
    el: h('span', { class: w['swatches'], role: 'radiogroup', 'aria-label': label }, ...buttons),
    show,
  };
}

/**
 * A few colors to take with one press. The one that is chosen has a check mark. The Tab key comes to it
 * once, the arrow keys go through the colors. Later, `setColor` chooses another.
 */
export const colorSwatches = (props: SwatchesProps): HTMLElement => kept(swatchesPart(props));

function patch(color: string): HTMLElement {
  const el = h('span', { class: p['patch'] });
  el.style.background = color;
  return el;
}

/** The color itself, as a patch. A see-through color shows a pattern behind it. */
export function colorSample({
  value,
  label,
  before,
}: {
  value: string;
  /** Says what the sample shows, in place of the code of the color: `New color`. */
  label?: string;
  /** A color to show beside it, to compare with: the one from before. */
  before?: string;
}): HTMLElement {
  const code = codeOf(value) ?? value;
  return h(
    'span',
    { class: p['sample'], role: 'img', 'aria-label': label ?? code },
    before !== undefined && patch(before),
    patch(code),
  );
}

type PickerProps = Change & { label: string; isCss: boolean };

/** The browser's own color picker as a patch. It knows only opaque colors: how much shows stays. */
function pickerPart({ label, value, isCss, onChange }: PickerProps): Part {
  let now = value;
  const code = (): string | undefined => (isCss ? codeOfCss : parseColor)(now ?? '');
  const el = h('input', {
    type: 'color',
    class: i['picker'],
    'aria-label': label,
    title: label,
    onInput: () => {
      const shows = (code() ?? '').slice(7);
      // After `transparent`, a color that is picked would not be seen
      now = codeOf(`${el.value}${isCss && shows === '00' ? '' : shows}`) ?? el.value;
      write();
      onChange(now);
    },
  });
  const write = (): void => {
    el.value = (code() ?? '#000000').slice(0, 7);
    toggleClass(el, i['is-unknown'], isCss && code() === undefined);
  };
  write();
  return {
    el,
    show: (next) => {
      now = next;
      write();
    },
  };
}

/**
 * A color of a form or a settings table: a patch that opens the browser's picker, the code to type, and
 * a few colors to take. A change in one shows in the others. Other attributes go to the field with the
 * code, such as an `id` for a `<label for>`. Later, `setColor` shows another color.
 */
export function colorField({
  label,
  pickerLabel,
  swatches = [],
  swatchesLabel = label,
  value,
  format = 'hex',
  onChange,
  ...attrs
}: InputProps & {
  /** The name of the patch that opens the picker: `Pick the label color`. */
  pickerLabel: string;
  swatches?: readonly ColorSwatch[];
  /** What the colors to take are. Left out, the `label`. */
  swatchesLabel?: string;
}): HTMLElement {
  const changed =
    (from: number) =>
    (next: string): void => {
      each.forEach((part, at) => {
        if (at !== from) part.show(next);
      });
      onChange(next);
    };
  const isCss = isAsTyped(format);
  const each: Part[] = [
    pickerPart({ label: pickerLabel, value, isCss, onChange: changed(0) }),
    inputPart({ ...attrs, label, value, format, onChange: changed(1) }),
    ...(swatches.length > 0
      ? [
          swatchesPart({
            label: swatchesLabel,
            swatches,
            value,
            format: isCss ? 'css' : 'hex',
            onChange: changed(2),
          }),
        ]
      : []),
  ];
  const el = h(
    'div',
    { class: i['field'], role: 'group', 'aria-label': label },
    ...each.map((part) => part.el),
  );
  return kept({ el, show: (next) => each.forEach((part) => part.show(next)) });
}
