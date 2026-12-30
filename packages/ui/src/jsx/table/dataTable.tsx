/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useState, type ReactNode } from '#jsx';

import { checkedOf, cx } from '../../shared/dom';
import { Button } from '../buttons/button';
import { VisuallyHidden } from '../layout/layout';
import { useLocale } from '../lib/context';
import { MoreRow } from '../lists/loadMore';
import { isBusy, isShown, type MoreProps } from '../lists/moreParts';
import { useNow } from '../lists/useKept';
import { Pagination } from '../navigation/pagination';
import { enCommon } from '../words/wordsCommon';
import { enFilter } from '../words/wordsFilter';
import { DataRows } from './dataRows';
import type { Column, DataTableProps, RowId } from './dataTableProps';
import { MANY } from './rowWindow';
import { TableFrame } from './table';
import { ColumnChoice } from './tableColumns';
import type { FilterKind } from './tableFilter';
import { HeadCell } from './tableHead';
import { AllBox, Cols, NoRows, Opener, Totals } from './tableParts';
import {
  filterRows,
  isFiltering,
  sortRows,
  valuesOf,
  type Filter,
  type Filters,
  type Sort,
} from './tableRows';

import t from '../../shared/table.module.css';
import s from './dataTable.module.css';

export type { Column, DataTableProps } from './dataTableProps';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFilter);

/** A table whose rows can be sorted by a column and chosen. For a plain one use `Table`. */
export function DataTable<Row extends { id: RowId }>(props: DataTableProps<Row>) {
  const { label, columns: all, onSort, onFilter, selected = [], onSelect, empty } = props;
  const { details, onExpand, onHide } = props;
  const { onLoadMore, more, loading, error, onRetry, noMore } = props;
  const given: MoreProps = { onLoadMore, more, loading, error, onRetry, noMore };
  const isWaiting = isBusy(given) || isShown(error);
  const words = useWords();
  const locale = useLocale(props.locale);
  const { selectAllLabel = words.selectAll, selectLabel = ({ id }) => String(id) } = props;
  const { detailsLabel = ({ id }) => `${words.details} ${String(id)}` } = props;
  const [ownSort, setOwnSort] = useState(props.defaultSort);
  const [ownFilters, setOwnFilters] = useState<Filters>(props.defaultFilters ?? {});
  const [said, setSaid] = useState('');
  const [ownExpanded, setOwnExpanded] = useState(props.defaultExpanded ?? []);
  const [ownHidden, setOwnHidden] = useState(props.defaultHidden ?? []);
  const expanded = props.expanded ?? ownExpanded;
  const hidden = props.hidden ?? ownHidden;
  const canHide = all.filter(({ hideable }, at) => at > 0 && hideable === true);
  // One that is hidden still sorts and filters: the line below the table says so
  const columns = all.filter((column) => !(canHide.includes(column) && hidden.includes(column.id)));
  const sort = props.sort === undefined ? ownSort : props.sort;
  const filters = props.filters ?? ownFilters;
  const found = sortRows(filterRows(props.rows, all, filters), all, sort, locale);
  const [parts, setParts] = useState(1);
  const [ownPage, setOwnPage] = useState(1);
  const { pageSize, showFirst } = props;
  const isPaged = pageSize !== undefined;
  const most = Math.max(1, pageSize ?? (showFirst === undefined ? Infinity : showFirst * parts));
  const pages = isPaged ? Math.max(1, Math.ceil(found.length / most)) : 1;
  // There may be fewer rows than when the page was opened
  const page = Math.min(ownPage, pages);
  const start = isPaged ? (page - 1) * most : 0;
  /** Those that show. What is chosen by "all" is among them: nobody chooses a row without seeing it. */
  const rows = found.slice(start, start + most);
  const isMany = rows.length > (props.wholeUpTo ?? MANY);
  const isFiltered = all.some(({ id }) => isFiltering(filters[id]));
  const chosen = new Set(selected);
  const open = new Set(expanded);
  const count = rows.filter(({ id }) => chosen.has(String(id))).length;
  const isEmpty = rows.length === 0 && !isWaiting && (empty !== undefined || isFiltered);
  /** What is chosen on another page stays chosen. */
  const elsewhere = (): string[] => {
    const here = new Set(rows.map(({ id }) => String(id)));
    return selected.filter((id) => !here.has(id));
  };
  const now = useNow({ selected, onSelect, expanded, onExpand });
  const select = (id: string, on: boolean): void => {
    const others = now.current.selected.filter((other) => other !== id);
    now.current.onSelect?.(on ? [...others, id] : others);
  };
  const expand = (id: string): void => {
    const others = now.current.expanded.filter((other) => other !== id);
    const next = others.length < now.current.expanded.length ? others : [...others, id];
    setOwnExpanded(next);
    now.current.onExpand?.(next, id);
  };
  const sortBy = (column: string): void => {
    const isTurned = sort?.column === column && sort.direction === 'ascending';
    const next: Sort = { column, direction: isTurned ? 'descending' : 'ascending' };
    setOwnSort(next);
    setOwnPage(1);
    setSaid(words.sortedBy(columns.find(({ id }) => id === column)?.title ?? '', next.direction));
    onSort?.(next);
  };
  const filterAll = (next: Filters): void => {
    setOwnFilters(next);
    setOwnPage(1);
    setSaid('');
    onFilter?.(next);
  };
  const filterBy = (column: string, filter: Filter | undefined): void => {
    const { [column]: _before, ...others } = filters;
    filterAll(filter === undefined ? others : { ...others, [column]: filter });
  };
  const openPage = (next: number): void => {
    setOwnPage(next);
    setSaid(words.outOf(next, pages));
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
  const classOf = (column: Column<Row>, at: number): string | undefined =>
    at === 0 ? nameClass(column) : cellClass(column);
  const head = (column: Column<Row>, at: number): ReactNode => (
    <HeadCell
      key={column.id}
      column={column}
      direction={sort?.column === column.id ? sort.direction : undefined}
      kind={kindOf(column)}
      filter={filters[column.id]}
      className={classOf(column, at)}
      locale={locale}
      onSort={sortBy}
      onFilter={filterBy}
    />
  );
  /** The cells before those of the columns. */
  const extra = (onSelect === undefined ? 0 : 1) + (details === undefined ? 0 : 1);
  /** What the cells have from their columns. */
  const shape = columns.map((column) => `${column.id} ${cellClass(column) ?? ''}`).join('\n');
  const hasTotals = columns.some(({ total }) => total !== undefined);
  // The app is asked for more only once all that are here show
  const ending: MoreProps =
    !isPaged && found.length > rows.length && !isWaiting
      ? { onLoadMore: () => setParts(parts + 1), more: 'button' }
      : given;
  const table = (
    <TableFrame label={label} rowCount={isMany ? rows.length + (hasTotals ? 2 : 1) : undefined}>
      {isMany ? <Cols extra={extra} columns={columns} /> : null}
      <thead>
        <tr aria-rowindex={isMany ? 1 : undefined}>
          {onSelect === undefined ? null : (
            <th scope="col" className={s['box']}>
              <AllBox
                label={selectAllLabel}
                count={count}
                of={rows.length}
                onChange={(on) =>
                  onSelect([...elsewhere(), ...(on ? rows.map(({ id }) => String(id)) : [])])
                }
              />
            </th>
          )}
          {details === undefined ? null : (
            <td className={s['box']}>
              <VisuallyHidden>{words.details}</VisuallyHidden>
            </td>
          )}
          {columns.map(head)}
        </tr>
      </thead>
      <DataRows
        rows={rows}
        isMany={isMany}
        empty={
          isEmpty ? (
            <NoRows cells={columns.length + extra}>{isFiltered ? undefined : empty}</NoRows>
          ) : null
        }
      >
        {(row, kept, at) => {
          const id = String(row.id);
          const isSelected = chosen.has(id);
          const boxLabel = onSelect === undefined ? undefined : selectLabel(row);
          const cells = columns.map((column) => column.cell(row));
          const isOpen = details !== undefined && open.has(id);
          const inside = isOpen ? details(row) : undefined;
          const openerLabel = details === undefined ? undefined : detailsLabel(row);
          const from = [shape, isSelected, boxLabel, isOpen, inside, openerLabel, at, ...cells];
          return kept(id, from, () => {
            const line = (
              <tr
                className={cx(isSelected && s['is-selected'], isShown(inside) && s['is-open'])}
                data-row={at}
                aria-rowindex={at === undefined ? undefined : at + 2}
              >
                {onSelect === undefined ? null : (
                  <td className={s['box']}>
                    <input
                      type="checkbox"
                      aria-label={boxLabel}
                      checked={isSelected}
                      onChange={(e: { target: EventTarget | null }) => select(id, checkedOf(e))}
                    />
                  </td>
                )}
                {openerLabel === undefined ? null : (
                  <td className={s['box']}>
                    <Opener label={openerLabel} isOpen={isOpen} onPress={() => expand(id)} />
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
            );
            // Always or never the same shape: else a row that opens would be a new one, and lose the focus
            return details === undefined ? (
              line
            ) : (
              <>
                {line}
                {isShown(inside) ? (
                  <tr className={s['details']}>
                    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- 中身を行の名前とそろえるための、空の所 */}
                    <td colSpan={extra} />
                    <td colSpan={columns.length}>{inside}</td>
                  </tr>
                ) : null}
              </>
            );
          });
        }}
      </DataRows>
      {rows.length === 0 ? null : (
        <Totals
          columns={columns}
          rows={found}
          extra={extra}
          classOf={classOf}
          rowIndex={isMany ? rows.length + 2 : undefined}
        />
      )}
    </TableFrame>
  );
  return (
    <div className={s['data']} aria-busy={isBusy(given) ? 'true' : undefined}>
      {canHide.length === 0 ? null : (
        <div className={s['tools']}>
          <ColumnChoice
            columns={canHide}
            hidden={hidden}
            onHide={(next) => {
              setOwnHidden(next);
              onHide?.(next);
            }}
          />
        </div>
      )}
      {table}
      {isFiltered ? (
        <div className={s['found']}>
          <span aria-hidden="true">{words.found(found.length)}</span>
          <Button emphasis="quiet" size="s" onClick={() => filterAll({})}>
            {words.clearFilters}
          </Button>
        </div>
      ) : null}
      {pages === 1 ? null : (
        <div className={s['pages']}>
          <Pagination label={label} page={page} count={pages} locale={locale} onChange={openPage} />
        </div>
      )}
      {/* What was done last: the new order, the page, or how many rows a filter left */}
      <VisuallyHidden status>
        {said === '' && isFiltered ? words.found(found.length) : said}
      </VisuallyHidden>
      <MoreRow {...ending} count={Math.min(most, props.rows.length)} />
    </div>
  );
}
