import { cx, h, type Attrs, type Child } from '../src/dom';

import s from '../src/button.module.css';

/** A button with a label. An icon goes before the label. In a form that it should send, give it `type: 'submit'`. */
export function button(
  {
    tone = 'neutral',
    quiet = false,
    ...attrs
  }: Attrs & {
    /** `primary`: the one thing to do here. `danger`: it cannot be undone. */
    tone?: 'neutral' | 'primary' | 'danger';
    /** No line around it until it is pointed at. */
    quiet?: boolean;
  },
  ...children: Child[]
): HTMLButtonElement {
  const look = cx(s['btn'], tone !== 'neutral' && s[`is-${tone}`], quiet && s['is-quiet']);
  return h('button', { type: 'button', ...attrs, class: cx(look, attrs['class']) }, ...children);
}
