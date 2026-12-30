import { checkedOf, cx, h, toggleClass, type Attrs, type Child } from '../shared/dom';

import s from '../shared/field.module.css';
import t from '../shared/textFields.module.css';

type FieldAttrs = Attrs & {
  /** Marks a value that cannot be used, for the eye and for screen readers. `setInvalid` changes it later. */
  invalid?: boolean;
};

const fieldAttrs = ({ invalid = false, ...attrs }: FieldAttrs, look?: string): Attrs => ({
  'aria-invalid': invalid ? 'true' : null,
  ...attrs,
  class: cx(s['input'], look, invalid && s['is-invalid'], attrs['class']),
});

/** One line of text, a number or a date. Give it an `id` with a `<label for>`, or an `aria-label`. */
export const textField = (attrs: FieldAttrs): HTMLInputElement =>
  h('input', { type: 'text', ...fieldAttrs(attrs) });

/** Files to send, with the browser's own words on its button. `accept` and `multiple` as in HTML. */
export const fileField = (attrs: FieldAttrs): HTMLInputElement =>
  textField({ ...attrs, type: 'file', class: cx(t['file'], attrs['class']) });

/** Several lines of text. `code` is for JSON and the like: a fixed-width font. */
export const textArea = ({
  code = false,
  ...attrs
}: FieldAttrs & { code?: boolean }): HTMLTextAreaElement =>
  h('textarea', { rows: 3, ...fieldAttrs(attrs, code ? s['is-code'] : undefined) });

/** One value out of a list, as `<option>`s: the browser's own list. In a bar, use `toolSelect`. */
export const selectField = (attrs: FieldAttrs, ...options: Child[]): HTMLSelectElement =>
  h('select', fieldAttrs(attrs), ...options);

/** Marks a field that is on the page already, or takes the mark away. */
export function setInvalid(field: HTMLElement, invalid: boolean): void {
  toggleClass(field, s['is-invalid'], invalid);
  if (invalid) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

type Checkable = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string | undefined;
  name?: string | undefined;
  value?: string | undefined;
  disabled?: boolean | undefined;
  lang?: string | undefined;
  title?: string | undefined;
  [other: `aria-${string}` | `data-${string}`]: string | undefined;
};

/** On or off, at once. In a form that is sent later, use a checkbox (`choice`). */
export function switchField(
  { checked, onChange, ...attrs }: Checkable,
  ...children: Child[]
): HTMLLabelElement {
  return h(
    'label',
    { class: s['switch'], for: attrs.id },
    h('input', {
      ...attrs,
      type: 'checkbox',
      role: 'switch',
      checked,
      onChange: (e) => onChange(checkedOf(e)),
    }),
    h('span', { class: s['switch-track'] }),
    ...children,
  );
}

/** A radio button or a checkbox with its label. Radio buttons of one question share a `name`. */
export function choice(
  { type, checked, onChange, lang, title, ...attrs }: Checkable & { type: 'radio' | 'checkbox' },
  ...children: Child[]
): HTMLLabelElement {
  return h(
    'label',
    { class: s['option'], lang, title },
    h('input', { ...attrs, type, checked, onChange: (e) => onChange(checkedOf(e)) }),
    h('span', null, ...children),
  );
}

/** The choices of one question, below each other or, with `inline`, next to each other. */
export function choices(
  {
    role,
    label,
    inline = false,
  }: { role?: 'group' | 'radiogroup'; label?: string; inline?: boolean },
  ...children: Child[]
): HTMLElement {
  return h(
    'div',
    { class: cx(s['options'], inline && s['is-inline']), role, 'aria-label': label },
    ...children,
  );
}
