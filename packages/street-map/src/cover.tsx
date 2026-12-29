/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { NEW_TAB } from '#core/internal';
import { Button, Link, Spinner } from '#ui';

import { cx } from './cx';
import type { MapCredit } from './engine';
import type { StageState } from './stageTypes';
import type { MapWords } from './words';

import s from './streetMap.module.css';

type SaidProps = { state: StageState; words: MapWords; onRetry: () => void };

/** What is said while there is no map, or why there is none. */
export function MapStatus({ state, words, onRetry }: SaidProps) {
  const { status, error, hasGap } = state;
  return (
    <div className={cx(s['said'], status === 'ready' && s['is-ready'])}>
      <p className={cx(s['status'], status === 'loading' && s['is-loading'])} role="status">
        {status === 'loading' ? <Spinner /> : null}
        {status === 'loading' ? words.loading : null}
        {status === 'error' ? words.errors[error ?? 'map'] : null}
        {status === 'ready' && hasGap ? words.gap : null}
      </p>
      {status === 'error' || (status === 'ready' && hasGap) ? (
        <Button
          onClick={(e: { currentTarget: unknown }) => {
            // The button goes away: on to the whole map, which stays
            if (e.currentTarget instanceof Element) e.currentTarget.closest('section')?.focus();
            onRetry();
          }}
        >
          {words.retry}
        </Button>
      ) : null}
    </div>
  );
}

/** Whom the map is from. Over everything else on the map, as its licence asks for it to be seen. */
export function Credits({ credits, name }: { credits: readonly MapCredit[]; name: string }) {
  return (
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari does not call a list without marks a list
    <ul className={s['credits']} role="list" aria-label={name}>
      {credits.map(({ text, href }) => (
        <li key={text}>
          {href === undefined ? (
            text
          ) : (
            <Link href={href} {...NEW_TAB}>
              {text}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
