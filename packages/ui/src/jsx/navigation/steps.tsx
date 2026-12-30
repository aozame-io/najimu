/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf } from '#core/internal';
import { CheckIcon, WarningIcon } from '#icons';
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import { isShown } from '../lists/moreParts';
import { enCommon } from '../words/wordsCommon';

import s from './steps.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type Step = {
  /** Tells the steps apart. */
  id: string;
  /** The name of the step. */
  title: ReactNode;
  /** A few words more, below the title. */
  description?: ReactNode;
  /** What has to be put right in this step, below the title: `The card was declined.` */
  error?: ReactNode;
  /** The page of the step. A step that is behind, or has an `error`, then is a link to it. */
  href?: string | undefined;
};

export type StepsProps = {
  /** What the steps lead to, for screen readers. */
  label: string;
  /** The steps, in this order. */
  items: readonly Step[];
  /** The id of the step the person is at. Those before it are done. */
  current: string;
  /** Said after the title of a step that is behind: `Done`. */
  doneLabel?: string;
  /** Goes back: a step that is behind, or has an `error`, then is a button. For pages, use `href`. */
  onSelect?: ((id: string) => void) | undefined;
};

/** The steps of something that is done in order, and which one the user is at. */
export function Steps({ label, items, current, doneLabel, onSelect }: StepsProps) {
  const words = useWords();
  const at = items.findIndex(({ id }) => id === current);
  return (
    <ol className={s['steps']} aria-label={label}>
      {items.map(({ id, title, description, error, href }, i) => {
        const hasError = isShown(error);
        const isDone = i < at && !hasError;
        const canGo = i !== at && (i < at || hasError);
        return (
          <li key={id} aria-current={i === at ? 'step' : undefined}>
            <span
              className={cx(s['number'], isDone && s['is-done'], hasError && s['has-error'])}
              aria-hidden={hasError ? 'true' : undefined}
            >
              {hasError ? <Icon name={WarningIcon} /> : isDone ? <Icon name={CheckIcon} /> : i + 1}
            </span>
            <span className={s['text']}>
              <span className={s['title']}>
                {canGo && href !== undefined ? (
                  <a {...safeHref(href)}>{title}</a>
                ) : canGo && onSelect !== undefined ? (
                  <button type="button" onClick={() => onSelect(id)}>
                    {title}
                  </button>
                ) : (
                  title
                )}
                {isDone ? <span className={s['done']}>{doneLabel ?? words.done}</span> : null}
              </span>
              {isShown(description) ? <span className={s['more']}>{description}</span> : null}
              {hasError ? <span className={s['error']}>{error}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
