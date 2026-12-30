/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronsUpDownIcon, ChevronUpIcon, PlusIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { Button, type Sort } from '#ui';
import { cx, dataTableStyles as d, Icon, tableStyles as t } from '#ui/internal';

import type { GridColumn } from './dataGrid';
import { enDashboard } from '../panels/wordsDashboard';

import s from './dataGrid.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDashboard);

type HeadProps<Row> = {
  columns: readonly GridColumn<Row>[];
  sort: Sort | null | undefined;
  onSort: ((sort: Sort) => void) | undefined;
};

/** The titles of the columns. One that can be sorted by is a button, and `aria-sort` says how it is. */
export function GridHead<Row>({ columns, sort, onSort }: HeadProps<Row>) {
  const sorter = (id: string, title: string): ReactNode => {
    const direction = sort?.column === id ? sort.direction : undefined;
    return (
      <button
        className={d['sort']}
        type="button"
        onClick={() =>
          onSort?.({
            column: id,
            direction: direction === 'ascending' ? 'descending' : 'ascending',
          })
        }
      >
        {title}
        <span className={cx(d['arrows'], direction !== undefined && d[`is-${direction}`])}>
          <Icon name={direction === undefined ? ChevronsUpDownIcon : ChevronUpIcon} size="s" />
        </span>
      </button>
    );
  };
  return (
    <thead>
      <tr>
        {columns.map(({ id, title, end, sortable }, at) => (
          <th
            key={id}
            scope="col"
            className={cx(end === true && s['is-end'], at === 0 && t['name'])}
            aria-sort={sort?.column === id ? sort.direction : undefined}
          >
            {sortable === true && onSort !== undefined ? sorter(id, title) : title}
          </th>
        ))}
      </tr>
    </thead>
  );
}

/** The button below the rows. */
export function AddRow({ onAdd }: { onAdd: () => void }) {
  const words = useWords();
  return (
    <div className={s['add']}>
      <Button emphasis="quiet" onClick={onAdd}>
        <Icon name={PlusIcon} size="s" /> {words.addRow}
      </Button>
    </div>
  );
}
