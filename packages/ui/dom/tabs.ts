import { cx, h, type Attrs, type Child } from '../src/dom';

import s from '../src/tabs.module.css';

/** The row that holds tabs. Name it with `aria-label`. The tabs in it may be those of a framework (`Tab`). */
export const tabList = (attrs: Attrs, ...children: Child[]): HTMLElement =>
  h('div', { role: 'tablist', ...attrs, class: cx(s['tabs'], attrs['class']) }, ...children);
