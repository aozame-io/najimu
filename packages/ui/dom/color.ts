/** A color to read, type and pick. The parts can stand alone; `colorField` has all of them in one row. */
import { formatColor, inkOn, isHalf, parseColor, type ColorFormat } from '../src/colorSpaces';
import { h } from '../src/dom';
import { CHECK, drawIcon } from '../src/icons';
import { radioForKey } from '../src/keys';
import { setInvalid, textField } from './field';

import i from '../src/colorInput.module.css';
import p from '../src/colorParts.module.css';
import w from '../src/colorSwatches.module.css';

/** An element, and how it goes on to another color without `onChange`. */
type Part<El extends HTMLElement = HTMLElement> = {
  el: El;
  show: (value: string | undefined) => void;
};

/** What a color is known by: its code, or the text as it is where that is no color we can read. */
const codeOf = (value: string | undefined): string | undefined =>
  value === undefined ? undefined : (parseColor(value) ?? value);

type Change = {
  /** `#5b5bd6`, or `#5b5bd680` where the last two digits say how much shows. Left out, none is chosen yet. */
  value?: string | undefined;
  /** Gets the code of the color, whichever way it was typed. */
  onChange: (value: string) => void;
};

type InputProps = Change & {
  id?: string | undefined;
  name?: string | undefined;
  disabled?: boolean | undefined;
  placeholder?: string | undefined;
  [other: `aria-${string}` | `data-${string}`]: string | undefined;

  /** Its name for screen readers: `Color code`. */
  label: string;
  /** How the color is written: `#5b5bd6`, `rgb(91 91 214)`, `hsl(240 60% 59.8%)`, `oklch(…)`. */
  format?: ColorFormat;
};

function inputPart({ label, format = 'hex', value, onChange, ...attrs }: InputProps): Part {
  let now = codeOf(value);
  let isTyping = false;
  const write = (): void => {
    const isColor = now !== undefined && parseColor(now) !== undefined;
    field.value = isColor ? formatColor(now ?? '', format) : (now ?? '');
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
    const next = parseColor(field.value);
    isTyping = true;
    setInvalid(field, next === undefined);
    if (next !== undefined && !isHalf(field.value)) take(next);
  });
  field.addEventListener('blur', () => {
    const next = isTyping ? parseColor(field.value) : undefined;
    isTyping = false;
    if (next !== undefined) take(next);
    write();
  });
  write();
  return {
    el: h('span', { class: i['row'] }, field),
    show: (next) => {
      now = codeOf(next);
      isTyping = false;
      write();
    },
  };
}

/**
 * The color as text, to read, copy and type. It takes every format, whichever it shows. What is no color
 * is marked, and the color from before comes back when the field is left. Other attributes go to the
 * `<input>`.
 */
export const colorInput = (props: InputProps): HTMLElement => inputPart(props).el;

/** A color with a name that is said and shown on hover: `{ value: '#0f7b4d', title: 'Green' }`. */
export type ColorSwatch = { value: string; title: string };
type SwatchesProps = Change & {
  /** What the colors are for, or what they are: `Brand colors`. */
  label: string;
  swatches: readonly ColorSwatch[];
};

function swatchesPart({ label, swatches, value, onChange }: SwatchesProps): Part {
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
    onChange(code);
  };
  const buttons = swatches.map((swatch) => {
    const color = h('span', { class: w['color'] });
    color.style.background = swatch.value;
    color.style.color = inkOn(parseColor(swatch.value) ?? '#ffffff');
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
 * once, the arrow keys go through the colors.
 */
export const colorSwatches = (props: SwatchesProps): HTMLElement => swatchesPart(props).el;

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

/** The browser's own color picker as a patch. It knows only opaque colors: how much shows stays. */
function pickerPart({ label, value, onChange }: Change & { label: string }): Part {
  let now = codeOf(value);
  const plain = (): string => (parseColor(now ?? '') ?? '#000000').slice(0, 7);
  const el = h('input', {
    type: 'color',
    class: i['picker'],
    'aria-label': label,
    title: label,
    value: plain(),
    onInput: () => {
      now = codeOf(`${el.value}${(parseColor(now ?? '') ?? '').slice(7)}`);
      if (now !== undefined) onChange(now);
    },
  });
  return {
    el,
    show: (next) => {
      now = codeOf(next);
      el.value = plain();
    },
  };
}

/**
 * A color of a form or a settings table: a patch that opens the browser's picker, the code to type, and
 * a few colors to take. A change in one shows in the others. Other attributes go to the field with the
 * code, such as an `id` for a `<label for>`.
 */
export function colorField({
  label,
  pickerLabel,
  swatches = [],
  swatchesLabel = label,
  value,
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
      parts.forEach((part, at) => {
        if (at !== from) part.show(next);
      });
      onChange(next);
    };
  const parts = [
    pickerPart({ label: pickerLabel, value, onChange: changed(0) }),
    inputPart({ ...attrs, label, value, onChange: changed(1) }),
    ...(swatches.length > 0
      ? [swatchesPart({ label: swatchesLabel, swatches, value, onChange: changed(2) })]
      : []),
  ];
  return h(
    'div',
    { class: i['field'], role: 'group', 'aria-label': label },
    ...parts.map((part) => part.el),
  );
}
