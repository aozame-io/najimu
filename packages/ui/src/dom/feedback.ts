import { cx, h, type Attrs, type Child } from '../shared/dom';
import { iconIn, type IconSource } from './icon';

import s from '../shared/feedback.module.css';

/** Where there is nothing to show: what would be here, and how to get it. */
export function empty(
  { icon, title, actions }: { icon?: IconSource; title?: Child; actions?: Child },
  ...children: Child[]
): HTMLElement {
  return h(
    'div',
    { class: s['empty'] },
    icon !== undefined && h('div', { class: s['empty-icon'] }, iconIn(icon, 'l')),
    title !== undefined && h('strong', { class: s['empty-title'] }, title),
    ...children,
    actions !== undefined && h('div', { class: s['empty-actions'] }, actions),
  );
}

/** Text that only supports the text next to it. */
export const muted = (...children: Child[]): HTMLElement =>
  h('span', { class: s['muted'] }, ...children);

/** What went wrong, in full. With `alert` a screen reader reads it when it appears. */
export function errorBox(
  { alert = false, ...attrs }: Attrs & { alert?: boolean },
  ...children: Child[]
): HTMLPreElement {
  return h(
    'pre',
    { role: alert ? 'alert' : null, ...attrs, class: cx(s['error'], attrs['class']) },
    ...children,
  );
}
