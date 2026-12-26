/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';
import { Meter, useLocale } from '#ui';
import { cx } from '#ui/internal';

import { budgetLeft } from './goalBudget';
import { enGoal } from './wordsLogs';

import s from './serviceGoal.module.css';

const useWords = /* @__PURE__ */ wordsOf(enGoal);

export type ServiceGoalProps = {
  /** What has to work: `Payments go through`. */
  label: string;
  /** The share that has to go well, below 1: `0.999` for 99.9%. */
  target: number;
  /** The share that did go well: `0.9994`. `null` when nothing was measured yet. */
  actual: number | null;
  /** Over which time: `30 days`. */
  period: string;
  /** Below the numbers: a small chart of how the budget went. */
  children?: ReactNode;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** With less than this left, it is time to be careful. */
const LITTLE = 0.25;

/**
 * How well a service keeps to its goal (an SLO), and how much of its error budget is left: what may go
 * wrong until the goal is missed.
 */
export function ServiceGoal(props: ServiceGoalProps) {
  const { label, target, actual, period, children, className } = props;
  const words = useWords();
  const locale = useLocale(props.locale);
  // As many digits as the goal has, and one more: 99.94% of 99.9%. Never rounded up to a goal that was missed
  const digits = Math.max(
    1,
    (String(Number((target * 100).toFixed(6))).split('.')[1] ?? '').length,
  );
  const percent = (value: number, more: number): string =>
    new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: more,
      roundingMode: 'floor',
    }).format(value);
  const left = actual === null ? null : budgetLeft(target, actual);
  const text = left === null ? '–' : left <= 0 ? words.goalSpent : words.goalLeft(percent(left, 0));
  return (
    <div className={cx(s['goal'], className)} role="group" aria-label={label}>
      <div className={s['label']}>{label}</div>
      <div className={s['numbers']}>
        <span className={cx(s['actual'], left !== null && left <= 0 && s['is-missed'])}>
          {actual === null ? '–' : percent(actual, digits + 1)}
        </span>
        <span className={s['target']}>{words.goalOf(percent(target, digits), period)}</span>
      </div>
      <Meter
        label={words.goalBudget}
        value={left ?? 0}
        text={text}
        tone={left === null || left >= LITTLE ? 'neutral' : left <= 0 ? 'danger' : 'warning'}
      />
      {children}
    </div>
  );
}
