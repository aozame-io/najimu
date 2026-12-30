import { cx, h, toggleClass, type Attrs, type Child } from '../shared/dom';
import { onTabKey } from '../shared/keys';
import { slideMark } from '../shared/motion';

import s from '../shared/tabs.module.css';

/** The row that holds tabs. Name it with `aria-label`. The tabs in it may be those of a framework (`Tab`). */
export const tabList = (attrs: Attrs, ...children: Child[]): HTMLElement =>
  h('div', { role: 'tablist', ...attrs, class: cx(s['tabs'], attrs['class']) }, ...children);

/**
 * One tab of a `tabList`. The Tab key goes to the selected one; the arrows, Home and End go to the others
 * and press them. In `onClick`, call `selectTab` and show the view of the tab.
 */
export function tab(
  { selected, ...attrs }: Attrs & { selected: boolean },
  ...children: Child[]
): HTMLButtonElement {
  const el = h(
    'button',
    {
      type: 'button',
      role: 'tab',
      'aria-selected': String(selected),
      tabindex: selected ? '0' : '-1',
      ...attrs,
      class: cx(s['tab'], selected && s['is-active'], attrs['class']),
    },
    ...children,
  );
  el.addEventListener('keydown', onTabKey);
  return el;
}

/** Makes a tab that is on the page the selected one of its row, in place of the one before. */
export function selectTab(el: HTMLElement): void {
  const row = el.closest('[role="tablist"]');
  if (row === null) return;
  const before = row.querySelector('[role="tab"][aria-selected="true"]');
  row.querySelectorAll<HTMLElement>('[role="tab"]').forEach((each) => {
    const isSelected = each === el;
    toggleClass(each, s['is-active'], isSelected);
    each.setAttribute('aria-selected', String(isSelected));
    each.tabIndex = isSelected ? 0 : -1;
  });
  // The line goes from the tab before to this one
  if (before !== null) slideMark(row, before);
  slideMark(row, el);
}
