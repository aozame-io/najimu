/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** The parts of a panel beside the work, as in developer tools: its bar, and a list of what happened. */
import type { ReactNode } from '#jsx';

import s from '../../shared/panel.module.css';

type Props = { /** What is in it. */ children?: ReactNode };

/** The bar at the top of a panel, which stays while the panel scrolls: what is shown, then its actions. */
export function PanelHeader({ children }: Props) {
  return <div className={s['header']}>{children}</div>;
}

/** Lines of what happened (calls, messages, events), each an `<li>`. */
export function LogList({ children }: Props) {
  return <ul className={s['list']}>{children}</ul>;
}

/** What a line is about, such as the name of an event. */
export function LogName({ children }: Props) {
  return <span className={s['log-name']}>{children}</span>;
}

/** The text of a line as it was given, with its line breaks. */
export function LogText({ children }: Props) {
  return <code className={s['log-text']}>{children}</code>;
}
