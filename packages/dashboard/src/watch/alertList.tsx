/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf } from '#core/internal';
import { BellIcon, BellOffIcon, CheckIcon, ClockIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { cx, Icon, useKept } from '#ui/internal';

import { enAlerts, type AlertState } from './wordsLogs';

import s from './alertList.module.css';

export type { AlertState } from './wordsLogs';

const useWords = /* @__PURE__ */ wordsOf(enAlerts);

export type AlertItem = {
  /** Tells the alerts apart. */
  id: string;
  /** What is wrong: `Many payments fail`. */
  title: string;
  /** `firing`: it is so now. `pending`: not for long enough yet. `silenced`: nobody is told. `resolved`: it is over. */
  state: AlertState;
  /** More about it, such as the number and the service: `6.2% of 5% on payments`. */
  detail?: ReactNode;
  /** Since when, as text: a `RelativeTime`. */
  time?: ReactNode;
  /** The address of its page. */
  href?: string;
  /** Buttons to do something about it: `Silence`. */
  actions?: ReactNode;
};

export type AlertListProps = {
  /** What the list is of, for screen readers: `Alerts of the shop`. */
  label: string;
  /** In any order: those that need someone are shown first. Those of one state stay as they are given. */
  items: readonly AlertItem[];
  /** How many there are of each state, above the list. Left out, they are there. */
  summary?: boolean;
  /** Instead of the list when there is none: that all is well. */
  empty?: ReactNode;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const STATES: readonly AlertState[] = ['firing', 'pending', 'silenced', 'resolved'];

const ICONS: Record<AlertState, typeof BellIcon> = {
  firing: BellIcon,
  pending: ClockIcon,
  silenced: BellOffIcon,
  resolved: CheckIcon,
};

/** What is wrong with a service, with what needs someone first. The state is a word and a shape, not only a color. */
export function AlertList({ label, items, summary = true, empty, className }: AlertListProps) {
  const words = useWords();
  const kept = useKept();
  if (items.length === 0) return empty === undefined ? null : <>{empty}</>;
  const groups = STATES.map((state) => ({
    state,
    some: items.filter((item) => item.state === state),
  })).filter(({ some }) => some.length > 0);
  return (
    <div className={cx(s['alerts'], className)}>
      {summary ? (
        <ul className={s['summary']}>
          {groups.map(({ state, some }) => (
            <li key={state} className={cx(s['count'], s[`is-${state}`])}>
              <span className={s['icon']}>
                <Icon name={ICONS[state]} size="s" />
              </span>
              {words.alertState[state]} <b>{some.length}</b>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className={s['list']} aria-label={label}>
        {groups
          .flatMap(({ some }) => some)
          .map(({ id, title, state, detail, time, href, actions }) =>
            kept(id, [words, title, state, detail, time, href, actions], () => (
              <li className={cx(s['item'], s[`is-${state}`])}>
                <span className={s['icon']}>
                  <Icon name={ICONS[state]} />
                </span>
                <div className={s['body']}>
                  <div className={s['title']}>
                    {href === undefined ? title : <a {...safeHref(href)}>{title}</a>}
                  </div>
                  <div className={s['about']}>
                    <span className={s['state']}>{words.alertState[state]}</span>
                    {time === undefined ? null : <span>{time}</span>}
                    {detail === undefined ? null : <span>{detail}</span>}
                  </div>
                </div>
                {actions === undefined ? null : <div className={s['actions']}>{actions}</div>}
              </li>
            )),
          )}
      </ul>
    </div>
  );
}
