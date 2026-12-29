import { cx, h, type Attrs, type Child } from '../src/dom';

import s from '../src/button.module.css';

/** A button with a label. An icon goes before the label. In a form that it should send, give it `type: 'submit'`. */
export function button(
  {
    emphasis = 'normal',
    tone = 'neutral',
    ...attrs
  }: Attrs & {
    /** `strong`: the one thing to do here. `quiet`: for a bar or a row. */
    emphasis?: 'strong' | 'normal' | 'quiet';
    /** `danger`: it takes something away. */
    tone?: 'neutral' | 'danger';
  },
  ...children: Child[]
): HTMLButtonElement {
  const look = cx(
    s['btn'],
    emphasis !== 'normal' && s[`is-${emphasis}`],
    tone === 'danger' && s['is-danger'],
  );
  return h('button', { type: 'button', ...attrs, class: cx(look, attrs['class']) }, ...children);
}
