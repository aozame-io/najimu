/** The parts of a panel beside the work, as in developer tools: its bar, and a list of what happened. */
import { h, type Child } from '../shared/dom';

import s from '../shared/panel.module.css';

/** The bar at the top of a panel, which stays while the panel scrolls: what is shown, then its actions. */
export const panelHeader = (...children: Child[]): HTMLElement =>
  h('div', { class: s['header'] }, ...children);

/** Lines of what happened (calls, messages, events), each an `<li>`. */
export const logList = (...lines: Child[]): HTMLUListElement =>
  h('ul', { class: s['list'] }, ...lines);

/** What a line is about, such as the name of an event. */
export const logName = (...children: Child[]): HTMLElement =>
  h('span', { class: s['log-name'] }, ...children);

/** The text of a line as it was given, with its line breaks. */
export const logText = (...children: Child[]): HTMLElement =>
  h('code', { class: s['log-text'] }, ...children);
