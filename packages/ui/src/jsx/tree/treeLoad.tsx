/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';

import { LoadLine } from '../feedback/loadParts';
import { loadState, type LoadProps } from '../feedback/loadState';
import { VisuallyHidden } from '../layout/layout';
import { enCommon } from '../words/wordsCommon';
import { FolderNotes } from './folderNotes';
import { TreeRows as Rows, type TreeProps as RowsProps } from './tree';
import { useTreeLines } from './treeLines';
import type { TreeItem } from './treeNav';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type TreeProps<T extends TreeItem = TreeItem> = RowsProps<T> &
  LoadProps & {
    /** What shows when there is no item, and nothing is loading or failed: `No files yet`. */
    empty?: ReactNode;
    /** Shows `Try again` beside the `error` of an item, and gets its id when it is pressed. */
    onRetryItem?: ((id: string) => void) | undefined;
  };

/**
 * Things inside of things, such as folders. The arrows go through it: to the side they open and
 * close. For two levels that always show, a `NavList` with headings is easier. Thousands of items
 * are fine: those in sight come first, and the others right after. When more than `wholeUpTo` show,
 * only those near what is in sight are on the page: the search of the browser does not find the others,
 * so give it a field that filters.
 */
export function Tree<T extends TreeItem>(props: TreeProps<T>) {
  const { loading, error, onRetry, empty, onRetryItem, ...rows } = props;
  const state = loadState(useWords(), { loading, error });
  const lines = useTreeLines(onRetryItem);
  const isNone = rows.items.length === 0;
  return (
    <>
      <Rows {...rows} lines={lines} aria-busy={state.busy} />
      <LoadLine state={state} onRetry={onRetry} block={isNone} />
      {isNone && state.said === null ? empty : null}
      <VisuallyHidden status>
        {state.said}
        <FolderNotes items={rows.items} expanded={rows.expanded} />
      </VisuallyHidden>
    </>
  );
}
