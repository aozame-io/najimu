/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronUpIcon, ChevronsUpDownIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { VisuallyHidden, type Sort } from '#ui';
import { enCommon, cx, Icon, dataTableStyles as t } from '#ui/internal';

import { enFiles } from './wordsFiles';

import s from './fileBrowser.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFiles);

export type FileHeadProps = {
  columns: readonly { id: string; title: string; sortable?: boolean; end?: boolean }[];
  sort: Sort | null | undefined;
  onSort: (column: string) => void;
  isChoosing: boolean;
  hasMenu: boolean;
};

/** The titles over the columns of a FileBrowser, which sort by them. */
export function FileHead({ columns, sort, onSort, isChoosing, hasMenu }: FileHeadProps) {
  const words = useWords();
  const head = (id: string, title: string, isSortable: boolean, className?: string): ReactNode => {
    const direction = sort?.column === id ? sort.direction : undefined;
    return (
      <div key={id} role="columnheader" aria-sort={direction} className={className}>
        {isSortable ? (
          <button type="button" className={t['sort']} onClick={() => onSort(id)}>
            {title}
            <span className={cx(t['arrows'], direction !== undefined && t[`is-${direction}`])}>
              <Icon name={direction === undefined ? ChevronsUpDownIcon : ChevronUpIcon} size="s" />
            </span>
          </button>
        ) : (
          title
        )}
      </div>
    );
  };
  return (
    <div role="rowgroup" className={s['rows']}>
      <div role="row" className={s['head']}>
        {isChoosing ? (
          <div role="columnheader" className={s['box']}>
            <VisuallyHidden>{words.chosen}</VisuallyHidden>
          </div>
        ) : null}
        {head('name', words.fileName, true, s['main'])}
        {columns.map(({ id, title, sortable = false, end = false }) =>
          head(id, title, sortable, cx(s['cell'], end && s['is-end'])),
        )}
        {hasMenu ? (
          <div role="columnheader" className={s['more']}>
            <VisuallyHidden>{words.menu}</VisuallyHidden>
          </div>
        ) : null}
      </div>
    </div>
  );
}
