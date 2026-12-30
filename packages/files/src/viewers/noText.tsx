/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';
import { VisuallyHidden } from '#ui';
import { cx, LoadLine, type LoadState } from '#ui/internal';

import { enViewers } from './wordsViewers';

import s from './textViewer.module.css';

const useWords = /* @__PURE__ */ wordsOf(enViewers);

/** What a viewer of text shows while it has none: that it is on its way, did not come, or is empty. */
export function NoText(props: {
  state: LoadState;
  onRetry?: (() => void) | undefined;
  className?: string | undefined;
}): ReactNode {
  const { state, onRetry, className } = props;
  const words = useWords();
  return (
    <div className={cx(s['viewer'], s['is-bare'], className)} aria-busy={state.busy}>
      {state.said === null ? (
        <p className={s['none']}>{words.emptyFile}</p>
      ) : (
        <LoadLine state={state} onRetry={onRetry} block />
      )}
      <VisuallyHidden status>{state.said}</VisuallyHidden>
    </div>
  );
}
