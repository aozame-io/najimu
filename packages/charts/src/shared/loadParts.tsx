/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus } from '#core/internal';
import type { ReactNode } from '#jsx';

import { useWords } from '../words';

import s from './chartLoad.module.css';

type PartProps = {
  children?: ReactNode;
  /** In the middle of the room it has. */
  block: boolean;
};

const classOf = (...names: (string | undefined)[]): string =>
  names.filter((name) => name !== undefined).join(' ');

/** Says that the numbers are on their way. It looks as `Loading` of `@najimu/ui`, which the charts do without. */
export function Loading({ children, block }: PartProps) {
  const words = useWords();
  const ref = useKeptFocus();
  return (
    <div ref={ref} className={classOf(s['load'], s['is-late'], block ? s['is-block'] : undefined)}>
      <span className={s['spinner']} aria-hidden="true" />
      <span role="status">{children ?? words.loading}</span>
    </div>
  );
}

/** Says that the numbers could not be fetched, with a way to try again, as `LoadError` of `@najimu/ui`. */
export function LoadError({
  children,
  block,
  onRetry,
}: PartProps & { onRetry: (() => void) | undefined }) {
  const words = useWords();
  const ref = useKeptFocus();
  return (
    <div ref={ref} className={classOf(s['load'], s['is-error'], block ? s['is-block'] : undefined)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
        <path d="M6 6l4 4M10 6l-4 4" />
      </svg>
      <span role="status">{children}</span>
      {onRetry === undefined ? null : (
        <button type="button" className={s['retry']} onClick={onRetry}>
          {words.retry}
        </button>
      )}
    </div>
  );
}
