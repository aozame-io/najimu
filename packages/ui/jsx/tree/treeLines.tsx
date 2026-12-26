/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** What an open item of a tree says while its own content is on its way, or did not come. */
import { wordsOf } from '#core/internal';
import { useEffect, useMemo, useRef } from '#jsx';

import { LoadLine } from '../feedback/loadParts';
import { loadState } from '../feedback/loadState';
import { isBusy, isShown } from '../lists/moreParts';
import { enCommon } from '../words/wordsCommon';
import type { TreeItem } from './treeNav';
import type { TreeLines } from './treeRowView';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

const hasFailed = ({ error }: TreeItem): boolean => isShown(error);
const isLoading = (item: TreeItem): boolean => isBusy(item) && !hasFailed(item);

/** The same object while a retry stays there or stays away, so that no row is drawn again for it. */
export function useTreeLines(onRetryItem: ((id: string) => void) | undefined): TreeLines {
  const retryRef = useRef(onRetryItem);
  useEffect(() => {
    retryRef.current = onRetryItem;
  });
  const words = useWords();
  const canRetry = onRetryItem !== undefined;
  return useMemo(
    () => ({
      isLoading,
      hasFailed,
      draw: (item) => (
        <LoadLine
          state={loadState(words, item)}
          onRetry={canRetry ? () => retryRef.current?.(item.id) : undefined}
          inRow
        />
      ),
    }),
    [canRetry, words],
  );
}
