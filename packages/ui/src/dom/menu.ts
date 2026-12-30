import { checkedOf, cx, h, type Attrs, type Child } from '../shared/dom';
import { holdMenu } from '../shared/keys';

import s from '../shared/menu.module.css';
import m from '../shared/motion.module.css';

/** What a menu opens from: the button and the `menuBody`, which is placed below it. */
export const menuAnchor = (attrs: Attrs, ...children: Child[]): HTMLElement =>
  h('div', { ...attrs, class: cx(s['menu'], attrs['class']) }, ...children);

/**
 * The box of a popup menu. Whoever opens it places it and sets `hidden`. A box of checkboxes
 * (`menuCheckbox`) is a labelled `group`: a `menu` may only hold menu items.
 */
export const menuBody = (attrs: Attrs, ...children: Child[]): HTMLElement =>
  h(
    'div',
    { role: 'menu', ...attrs, class: cx(s['menu-body'], m['pops'], attrs['class']) },
    ...children,
  );

/** A row that holds a checkbox: the menu stays open while several are ticked. */
export function menuCheckbox({
  title,
  checked,
  onChange,
}: {
  title: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): HTMLLabelElement {
  return h(
    'label',
    { class: s['menu-item'] },
    h('input', { type: 'checkbox', checked, onChange: (e) => onChange(checkedOf(e)) }),
    title,
  );
}

/** A row that holds a field, such as a `<select>`, with its label before it. */
export const menuField = ({ label }: { label: string }, ...children: Child[]): HTMLLabelElement =>
  h('label', { class: s['menu-item'] }, h('span', { class: s['menu-title'] }, label), ...children);

/**
 * `<details>` as a menu: its `<summary>` opens it; Escape, a click elsewhere and Tab close it. With
 * `floats` the list lies over the page, so that a box that scrolls does not cut it off.
 */
export function menuDetails(
  { floats }: { floats?: 'start' | 'end' },
  ...children: Child[]
): HTMLDetailsElement {
  const details = h('details', { class: s['menu'] }, ...children);
  holdMenu(details, floats);
  return details;
}
