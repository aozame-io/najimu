/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronUpIcon, ChevronsUpDownIcon } from '#icons';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';

import { checkedOf, cx } from '../../src/dom';
import { Button } from '../buttons/button';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { useLocale } from '../lib/context';
import { MoreRow } from '../lists/loadMore';
import { isBusy, isShown, type MoreProps } from '../lists/moreParts';
import { useKept, useNow } from '../lists/useKept';
import { enCommon } from '../words/wordsCommon';
import { Table } from './table';
import { ColumnFilter, type FilterKind } from './tableFilter';
import {
  filterRows,
  isFiltering,
  sortRows,
  valuesOf,
  type CellValue,
  type Filter,
  type Filters,
  type Sort,
} from './tableRows';

import s from './dataTable.module.css';
import t from './table.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type Column<Row> = {
  id: string;
  title: string;
  cell: (row: Row) => ReactNode;
  /**
   * What the column is sorted and filtered by: a text, a number, or a day as `2026-12-22`. With it
   * the table sorts and filters the rows itself. Leave it out when your server does it.
   */
  value?: (row: Row) => CellValue;
  /** Its title becomes a button that sorts by it. */
  sortable?: boolean;
  /**
   * Puts a filter in its head: for text, for a range of numbers or of days, or a few to tick.
   * `'select'` offers the values that the rows have; `[{ id, title }]` names them yourself.
   */
  filter?: 'select' | FilterKind;
  /** For numbers: at the end, so that the digits stand under each other. */
  end?: boolean;
  /** Keeps it on one line. For short values, which a narrow window would break, Japanese ones most of all. */
  nowrap?: boolean;
};

export type DataTableProps<Row extends { id: string }> = MoreProps & {
  /** What the rows are, for screen readers. */
  label: string;
  /** The first one names the row. */
  columns: readonly Column<Row>[];
  /**
   * The table sorts and filters them by the `value` of a column. For a column without one they are
   * shown as given: sorting and filtering it is up to you, or to your server.
   */
  rows: readonly Row[];
  /** Left out, the table keeps the order the user asks for. `null`: none, and you keep it. */
  sort?: Sort | null | undefined;
  /** The order at first, while the table keeps it. */
  defaultSort?: Sort;
  onSort?: (sort: Sort) => void;
  /** Left out, the table keeps what the user filters by. */
  filters?: Filters | undefined;
  /** The filters at first, while the table keeps them. */
  defaultFilters?: Filters;
  onFilter?: (filters: Filters) => void;
  /** The language whose order the text is sorted in: `ja`. Left out, it is that of the provider. */
  locale?: string;
  /** The ids of the chosen rows. With `onSelect`, each row has a checkbox. */
  selected?: readonly string[];
  onSelect?: (selected: string[]) => void;
  /** `Choose all` */
  selectAllLabel?: string;
  /** `(row) => "Choose " + row.name` */
  selectLabel?: (row: Row) => string;
  /** Shown when there are no rows: an `Empty`. */
  empty?: ReactNode;
};

/** A checkbox for all of them, which also says when it is only some. */
function AllBox({ label, count, of, onChange }: AllBoxProps) {
  const boxRef = useRef<HTMLInputElement>(null);
  const isSome = count > 0 && count < of;
  useEffect(() => {
    if (boxRef.current !== null) boxRef.current.indeterminate = isSome;
  }, [isSome]);
  return (
    <input
      ref={boxRef}
      type="checkbox"
      aria-label={label}
      checked={of > 0 && count === of}
      onChange={(e: { target: EventTarget | null }) => onChange(checkedOf(e))}
    />
  );
}
type AllBoxProps = { label: string; count: number; of: number; onChange: (on: boolean) => void };

/** A table whose rows can be sorted by a column and chosen. For a plain one use `Table`. */
export function DataTable<Row extends { id: string }>(props: DataTableProps<Row>) {
  const { label, columns, onSort, onFilter, selected = [], onSelect, empty } = props;
  const { onLoadMore, more, loading, error, onRetry, noMore } = props;
  const parts: MoreProps = { onLoadMore, more, loading, error, onRetry, noMore };
  const isWaiting = isBusy(parts) || isShown(error);
  const words = useWords();
  const locale = useLocale(props.locale);
  const { selectAllLabel = words.selectAll, selectLabel = ({ id }) => id } = props;
  const [ownSort, setOwnSort] = useState(props.defaultSort);
  const [ownFilters, setOwnFilters] = useState<Filters>(props.defaultFilters ?? {});
  const [said, setSaid] = useState('');
  const sort = props.sort === undefined ? ownSort : props.sort;
  const filters = props.filters ?? ownFilters;
  const rows = sortRows(filterRows(props.rows, columns, filters), columns, sort, locale);
  const isFiltered = columns.some(({ id }) => isFiltering(filters[id]));
  const chosen = new Set(selected);
  const count = rows.filter(({ id }) => chosen.has(id)).length;
  const isEmpty = rows.length === 0 && !isWaiting && (empty !== undefined || isFiltered);
  /** What is chosen on another page stays chosen. */
  const elsewhere = (): string[] => {
    const here = new Set(rows.map(({ id }) => id));
    return selected.filter((id) => !here.has(id));
  };
  const now = useNow({ selected, onSelect });
  const select = (id: string, on: boolean): void => {
    const others = now.current.selected.filter((other) => other !== id);
    now.current.onSelect?.(on ? [...others, id] : others);
  };
  const sortBy = (column: string): void => {
    const isTurned = sort?.column === column && sort.direction === 'ascending';
    const next: Sort = { column, direction: isTurned ? 'descending' : 'ascending' };
    setOwnSort(next);
    setSaid(words.sortedBy(columns.find(({ id }) => id === column)?.title ?? '', next.direction));
    onSort?.(next);
  };
  const filterBy = (column: string, filter: Filter | undefined): void => {
    const { [column]: _before, ...others } = filters;
    const next = filter === undefined ? others : { ...others, [column]: filter };
    setOwnFilters(next);
    setSaid('');
    onFilter?.(next);
  };
  const clearFilters = (): void => {
    setOwnFilters({});
    setSaid('');
    onFilter?.({});
  };
  const kindOf = ({ filter, value }: Column<Row>): FilterKind | undefined => {
    if (filter !== 'select') return filter;
    if (value === undefined) return [];
    return valuesOf(props.rows, value, locale).map((id) => ({ id, title: id }));
  };
  const cellClass = ({ end, nowrap }: Column<Row>): string | undefined =>
    cx(end === true && s['is-end'], nowrap === true && s['is-nowrap']);
  /** The first column names the row. */
  const nameClass = (column: Column<Row>): string | undefined => cx(cellClass(column), t['name']);
  const head = (column: Column<Row>, at: number): ReactNode => {
    const { id, title, sortable } = column;
    const direction = sort?.column === id ? sort.direction : undefined;
    const kind = kindOf(column);
    return (
      <th
        key={id}
        scope="col"
        aria-sort={direction}
        className={at === 0 ? nameClass(column) : cellClass(column)}
      >
        <span className={cx(kind !== undefined && s['head'])}>
          {sortable === true ? (
            <button className={s['sort']} type="button" onClick={() => sortBy(id)}>
              {title}
              <span className={cx(s['arrows'], direction !== undefined && s[`is-${direction}`])}>
                <Icon
                  name={direction === undefined ? ChevronsUpDownIcon : ChevronUpIcon}
                  size="s"
                />
              </span>
            </button>
          ) : (
            title
          )}
          {kind === undefined ? null : (
            <ColumnFilter
              title={title}
              kind={kind}
              filter={filters[id]}
              onFilter={(filter) => filterBy(id, filter)}
              locale={locale}
            />
          )}
        </span>
      </th>
    );
  };
  /** What the cells have from their columns. */
  const shape = columns.map((column) => `${column.id} ${cellClass(column) ?? ''}`).join('\n');
  const kept = useKept();
  const table = (
    <Table label={label}>
      <thead>
        <tr>
          {onSelect === undefined ? null : (
            <th scope="col" className={s['box']}>
              <AllBox
                label={selectAllLabel}
                count={count}
                of={rows.length}
                onChange={(on) =>
                  onSelect([...elsewhere(), ...(on ? rows.map(({ id }) => id) : [])])
                }
              />
            </th>
          )}
          {columns.map(head)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const isSelected = chosen.has(row.id);
          const boxLabel = onSelect === undefined ? undefined : selectLabel(row);
          const cells = columns.map((column) => column.cell(row));
          return kept(row.id, [shape, isSelected, boxLabel, ...cells], () => (
            <tr className={cx(isSelected && s['is-selected'])}>
              {onSelect === undefined ? null : (
                <td className={s['box']}>
                  <input
                    type="checkbox"
                    aria-label={boxLabel}
                    checked={isSelected}
                    onChange={(e: { target: EventTarget | null }) => select(row.id, checkedOf(e))}
                  />
                </td>
              )}
              {columns.map((column, i) =>
                i === 0 ? (
                  <th key={column.id} scope="row" className={nameClass(column)}>
                    <div className={cx(column.nowrap !== true && t['readable'])}>{cells[i]}</div>
                  </th>
                ) : (
                  <td key={column.id} className={cellClass(column)}>
                    {cells[i]}
                  </td>
                ),
              )}
            </tr>
          ));
        })}
        {isEmpty ? (
          <tr>
            <td colSpan={columns.length + (onSelect === undefined ? 0 : 1)}>
              {isFiltered ? <p className={s['none']}>{words.found(0)}</p> : empty}
            </td>
          </tr>
        ) : null}
      </tbody>
    </Table>
  );
  return (
    <div className={s['data']} aria-busy={isBusy(parts) ? 'true' : undefined}>
      {table}
      {isFiltered ? (
        <div className={s['found']}>
          <span aria-hidden="true">{words.found(rows.length)}</span>
          <Button quiet size="s" onClick={clearFilters}>
            {words.clearFilters}
          </Button>
        </div>
      ) : null}
      {/* What was done last: the new order, or how many rows a filter left */}
      <VisuallyHidden status>
        {said === '' && isFiltered ? words.found(rows.length) : said}
      </VisuallyHidden>
      <MoreRow {...parts} count={props.rows.length} />
    </div>
  );
}
