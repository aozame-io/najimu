import { cx, h, type Child } from '../shared/dom';
import { CHEVRON, drawIcon } from '../shared/icons';
import type { PartAttrs } from './icon';

import k from '../shared/kbd.module.css';
import s from '../shared/text.module.css';

/** A keyboard shortcut, next to what it does. */
export const kbd = (...children: Child[]): HTMLElement =>
  h('kbd', { class: k['kbd'], dir: 'ltr' }, ...children);

/** Details that only some readers want, closed until asked for. */
export function disclosure(
  {
    title,
    level,
    ...attrs
  }: PartAttrs & {
    /** Text, an element, or a list of them. */
    title: Child;
    /** Makes the title a heading, so that screen readers can go from one to the next. */
    level?: 2 | 3 | 4;
    /** Of those with the same name, the browser keeps one open. */
    name?: string;
    /** Whether it starts open. Later, set `open` of the element. */
    open?: boolean;
    style?: string | undefined;
    onToggle?: ((event: Event) => void) | undefined;
  },
  ...children: Child[]
): HTMLDetailsElement {
  const summary = h(
    'summary',
    null,
    drawIcon(CHEVRON),
    h(level === undefined ? 'span' : (`h${level}` as const), null, title),
  );
  const details = h(
    'details',
    { ...attrs, class: cx(s['disclosure'], attrs.class) },
    summary,
    h('div', null, ...children),
  );
  if (level !== undefined) {
    // With a heading in its summary, NVDA says nothing when it opens or closes. This makes it speak
    const tell = (): void => summary.setAttribute('aria-expanded', String(details.open));
    tell();
    details.addEventListener('toggle', tell);
  }
  return details;
}
