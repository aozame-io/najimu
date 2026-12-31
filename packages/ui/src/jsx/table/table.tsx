/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';

import s from '../../shared/table.module.css';

export type TableProps = {
  /** What the rows are, for screen readers. */
  label: string;
  /**
   * Where there is no room for the columns: `scroll` moves the table sideways, `stack` puts the cells of a
   * row below each other. For `stack`, write the name of the column on each `<td>` as `data-label`.
   */
  narrow?: 'scroll' | 'stack';
  /** Rows that are less high, for a panel with little room. On a touch screen they stay as high as others. */
  compact?: boolean;
  /** `<thead>` and `<tbody>`. The first cell of a row is a `<th scope="row">` when it names the row. */
  children: ReactNode;
};

type TableFrameProps = {
  label: string;
  narrow?: TableProps['narrow'];
  compact?: boolean | undefined;
  children: ReactNode;
  /** With the head, where some of the rows are not on the page. */
  rowCount?: number | undefined;
};

/** A `Table`, which can also say that it has more rows than are on the page. */
export function TableFrame(props: TableFrameProps) {
  const { label, narrow = 'scroll', compact = false, rowCount, children } = props;
  return (
    <div
      className={cx(s['scroll'], narrow === 'stack' && s['stacks'], compact && s['is-compact'])}
      role="region"
      aria-label={label}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 横に長い表を、キーボードでも動かせるように
      tabIndex={0}
    >
      <table className={s['table']} aria-label={label} aria-rowcount={rowCount}>
        {children}
      </table>
    </div>
  );
}

/** Rows of the same kind. A wide one scrolls sideways in its place, also with the keyboard. */
export function Table({ label, narrow, compact, children }: TableProps) {
  return (
    <TableFrame label={label} narrow={narrow} compact={compact}>
      {children}
    </TableFrame>
  );
}

export type TableSectionProps = {
  /** How many columns the table has. */
  columns: number;
  /** For a part of a section. */
  nested?: boolean;
  /** The name of the rows below it. */
  children: ReactNode;
};

/** A row that names the ones below it. Give each section a `<tbody>` of its own, with this as its first row. */
export function TableSection({ columns, nested = false, children }: TableSectionProps) {
  return (
    <tr className={cx(s['section'], nested && s['is-nested'])}>
      <th scope="rowgroup" colSpan={columns}>
        {children}
      </th>
    </tr>
  );
}
