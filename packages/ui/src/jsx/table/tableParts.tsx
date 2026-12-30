/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronRightIcon } from '#icons';
import { useEffect, useRef, type ReactNode } from '#jsx';

import { checkedOf, cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { ariaBool } from '../lib/aria';
import { enCommon } from '../words/wordsCommon';
import { enFilter } from '../words/wordsFilter';
import type { Column } from './dataTableProps';

import s from './dataTable.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFilter);

/** A checkbox for all of them, which also says when it is only some. */
export function AllBox({ label, count, of, onChange }: AllBoxProps) {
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

type OpenerProps = { label: string; isOpen: boolean; onPress: () => void };

/** At the start of a row that has details. */
export function Opener({ label, isOpen, onPress }: OpenerProps) {
  return (
    <IconButton
      size="s"
      className={cx(s['opener'], isOpen && s['is-open'])}
      icon={<ChevronRightIcon />}
      label={label}
      aria-expanded={ariaBool(isOpen)}
      onClick={onPress}
    />
  );
}
type AllBoxProps = { label: string; count: number; of: number; onChange: (on: boolean) => void };

type TotalsProps<Row> = {
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  /** How many cells stand before those of the columns. */
  extra: number;
  classOf: (column: Column<Row>, at: number) => string | undefined;
  /** Its place, where some of the rows are not on the page. */
  rowIndex: number | undefined;
};

/** The last row, if a column has something to say there. */
export function Totals<Row>({
  columns,
  rows,
  extra,
  classOf,
  rowIndex,
}: TotalsProps<Row>): ReactNode {
  const words = useWords();
  if (columns.every(({ total }) => total === undefined)) return null;
  return (
    <tfoot>
      <tr aria-rowindex={rowIndex}>
        {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- チェックボックスと開くボタンの下は空ける */}
        {extra === 0 ? null : <td colSpan={extra} />}
        {columns.map((column, at) =>
          at === 0 ? (
            <th key={column.id} scope="row" className={classOf(column, at)}>
              {column.total === undefined ? words.sum : column.total(rows)}
            </th>
          ) : (
            <td key={column.id} className={classOf(column, at)}>
              {column.total?.(rows)}
            </td>
          ),
        )}
      </tr>
    </tfoot>
  );
}

type ColsProps<Row> = { columns: readonly Column<Row>[]; extra: number };

/** What keeps the width of the columns (columnWidths.ts). */
export function Cols<Row>({ columns, extra }: ColsProps<Row>) {
  return (
    <colgroup>
      {Array.from({ length: extra }, (_, i) => (
        <col key={`extra ${String(i)}`} />
      ))}
      {columns.map(({ id }) => (
        <col key={id} />
      ))}
    </colgroup>
  );
}

/** The one row of a table without any. Without `children` it says that the filters left none. */
export function NoRows({ cells, children }: { cells: number; children: ReactNode }) {
  const words = useWords();
  return (
    <tr>
      <td colSpan={cells}>
        {children === undefined ? <p className={s['none']}>{words.found(0)}</p> : children}
      </td>
    </tr>
  );
}
