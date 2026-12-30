import { cx, h, type Attrs, type Child } from '../shared/dom';
import { hrefOf } from '../shared/href';
import { sizeClass, type Size } from '../shared/look';
import { iconIn, type PartAttrs, type IconSource } from './icon';

import s from '../shared/button.module.css';

type ButtonLook = {
  /** `strong`: the one thing to do here. `quiet`: for a bar or a row. */
  emphasis?: 'strong' | 'normal' | 'quiet';
  /** `danger`: it takes something away. */
  tone?: 'neutral' | 'danger';
  /** `s` for rows and narrow bars, `l` for the main thing on a page and for fingers. */
  size?: Size;
};

const buttonAttrs = ({
  emphasis = 'normal',
  tone = 'neutral',
  size,
  ...attrs
}: Attrs & ButtonLook): Attrs => ({
  ...attrs,
  class: cx(
    s['btn'],
    emphasis !== 'normal' && s[`is-${emphasis}`],
    tone === 'danger' && s['is-danger'],
    sizeClass(size),
    attrs['class'],
  ),
});

/** A button with a label. An icon goes before the label. In a form that it should send, give it `type: 'submit'`. */
export const button = (attrs: Attrs & ButtonLook, ...children: Child[]): HTMLButtonElement =>
  h('button', { type: 'button', ...buttonAttrs(attrs) }, ...children);

/** A link that looks like a button: it leads somewhere, where a `button` does something. */
export const buttonLink = (
  { href, ...attrs }: Attrs & ButtonLook & { href: string },
  ...children: Child[]
): HTMLAnchorElement => h('a', { ...buttonAttrs(attrs), href: hrefOf(href) }, ...children);

/** A small button with only an icon, inside a row or a table. In a bar, use `toolButton`. */
export function iconButton({
  icon,
  label,
  pressed,
  size,
  ...attrs
}: PartAttrs & {
  icon: IconSource;
  /** The accessible name and the tooltip. */
  label: string;
  /**
   * On or off, for one that stays pressed. Leave it out for one that only does something. Later, set
   * `aria-pressed` of the element.
   */
  pressed?: boolean | undefined;
  size?: Size;
  disabled?: boolean | undefined;
}): HTMLButtonElement {
  return h(
    'button',
    {
      type: 'button',
      title: label,
      'aria-label': label,
      'aria-pressed': pressed === undefined ? null : String(pressed),
      ...attrs,
      class: cx(
        s['icon-btn'],
        pressed !== undefined && s['is-toggle'],
        sizeClass(size),
        attrs.class,
      ),
    },
    iconIn(icon, 'm'),
  );
}
