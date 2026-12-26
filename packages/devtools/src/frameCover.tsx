/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, useKeptFocus } from '#core/internal';
import type { ReactNode } from '#jsx';
import { Button, Link, Spinner } from '#ui';
import { enCommon, cx } from '#ui/internal';

import { isWeb } from './frameParts';

import s from './frame.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

/** What lies over a frame while its page is on the way, and when it did not come. */
export function FrameCover({
  phase,
  src,
  fallback,
  onRetry,
}: {
  phase: string;
  src: string | undefined;
  fallback: ReactNode;
  onRetry: () => void;
}) {
  const words = useWords();
  const [waitRef, keptRef] = [useKeptFocus(), useKeptFocus()];
  if (phase === 'loading')
    return (
      <div key="loading" ref={waitRef} className={cx(s['cover'], s['is-loading'])} role="status">
        <Spinner />
        {words.loading}
      </div>
    );
  if (phase !== 'failed') return null;
  return (
    <div key="failed" ref={keptRef} className={cx(s['cover'], s['is-failed'])}>
      <div role="status">{fallback ?? words.frameFailed}</div>
      <div className={s['actions']}>
        <Button size="s" onClick={onRetry}>
          {words.retry}
        </Button>
        {isWeb(src) ? (
          <Link href={src} target="_blank" rel="noopener noreferrer">
            {words.frameOpen}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
