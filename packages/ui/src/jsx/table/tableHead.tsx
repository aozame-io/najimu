/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { ChevronUpIcon, ChevronsUpDownIcon } from '#icons';

import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import type { Column } from './dataTableProps';
import { ColumnFilter, type FilterKind } from './tableFilter';
import type { Filter, Sort } from './tableRows';

import s from './dataTable.module.css';

type HeadCellProps = {
  column: Pick<Column<never>, 'id' | 'sortable' | 'title'>;
  /** Of the order that the rows have now, when it goes by this column. */
  direction: Sort['direction'] | undefined;
  kind: FilterKind | undefined;
  filter: Filter | undefined;
  className: string | undefined;
  locale: string | undefined;
  onSort: (column: string) => void;
  onFilter: (column: string, filter: Filter | undefined) => void;
};

/** The title of a column of a `DataTable`, with the button of its order and that of its filter. */
export function HeadCell(props: HeadCellProps) {
  const { direction, kind, filter, className, locale, onSort, onFilter } = props;
  const { id, title, sortable } = props.column;
  return (
    <th scope="col" aria-sort={direction} className={className}>
      <span className={cx(kind !== undefined && s['head'])}>
        {sortable === true ? (
          <button className={s['sort']} type="button" onClick={() => onSort(id)}>
            {title}
            <span className={cx(s['arrows'], direction !== undefined && s[`is-${direction}`])}>
              <Icon name={direction === undefined ? ChevronsUpDownIcon : ChevronUpIcon} size="s" />
            </span>
          </button>
        ) : (
          title
        )}
        {kind === undefined ? null : (
          <ColumnFilter
            title={title}
            kind={kind}
            filter={filter}
            onFilter={(next) => onFilter(id, next)}
            locale={locale}
          />
        )}
      </span>
    </th>
  );
}
