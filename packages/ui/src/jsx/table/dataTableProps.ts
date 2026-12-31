import type { ReactNode } from '#jsx';

import type { MoreProps } from '../lists/moreParts';
import type { FilterKind } from './tableFilter';
import type { CellValue, Filters, Sort } from './tableRows';

export type Column<Row> = {
  /** Tells the columns apart. */
  id: string;
  /** The words at the top of the column. */
  title: string;
  /** Draws the cell of a row. */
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
  /**
   * What stands below the column, in a last row: `(rows) => sum(rows)`. It gets the rows that
   * pass the filters, also those that `showFirst` holds back. Of rows that come in pages these are only some: let your server count.
   */
  total?: ((rows: readonly Row[]) => ReactNode) | undefined;
  /** The user can hide it, with a button over the table. The first column always shows. */
  hideable?: boolean;
};

/** What tells a row from the others. */
export type RowId = string | number;

export type DataTableProps<Row extends { id: RowId }> = MoreProps & {
  /** What the rows are, for screen readers. */
  label: string;
  /** The first one names the row. */
  columns: readonly Column<Row>[];
  /**
   * The table sorts and filters them by the `value` of a column. For a column without one they are
   * shown as given: sorting and filtering it is up to you, or to your server. The `id` of a row can be a
   * number; `selected` and `expanded` hold it as a text: `'12'`.
   */
  rows: readonly Row[];
  /**
   * How many rows show at first, of a long table. A button below shows as many again. The table sorts,
   * filters and adds up all of `rows` before, so the first ones are the first of all.
   */
  showFirst?: number | undefined;
  /**
   * How many rows stand on a page. Ways to the other pages show below the table, which sorts and filters
   * all of `rows` before. When your server keeps the pages, leave it out and put a `Pagination` below.
   */
  pageSize?: number | undefined;
  /**
   * With more rows than this, only those near what is in sight are on the page. The search of the
   * browser then does not find the others. 200, unless it is given. `Infinity`: always all of them.
   */
  wholeUpTo?: number | undefined;
  /** Left out, the table keeps the order the user asks for. `null`: none, and you keep it. */
  sort?: Sort | null | undefined;
  /** The order at first, while the table keeps it. */
  defaultSort?: Sort;
  /** The person asked for another order. */
  onSort?: (sort: Sort) => void;
  /** Left out, the table keeps what the user filters by. */
  filters?: Filters | undefined;
  /** The filters at first, while the table keeps them. */
  defaultFilters?: Filters;
  /** The person changed what the rows are narrowed to. */
  onFilter?: (filters: Filters) => void;
  /** The language whose order the text is sorted in: `ja`. Left out, it is that of the provider. */
  locale?: string;
  /** The ids of the chosen rows. With `onSelect`, each row has a checkbox. */
  selected?: readonly string[];
  /** Called with the ids of all that are chosen now. */
  onSelect?: (selected: string[]) => void;
  /** `Choose all` */
  selectAllLabel?: string;
  /** `(row) => "Choose " + row.name` */
  selectLabel?: (row: Row) => string;
  /**
   * More about a row, which opens below it with a button at its start. `null` for a row that has none.
   * It is only asked for while the row is open.
   */
  details?: ((row: Row) => ReactNode) | undefined;
  /** The name of that button: `(row) => "Details of " + row.name`. */
  detailsLabel?: (row: Row) => string;
  /** The ids of the rows that are open. Left out, the table keeps them. */
  expanded?: readonly string[] | undefined;
  /** Those that are open at first, while the table keeps them. */
  defaultExpanded?: readonly string[];
  /** A row was opened or closed. Called with the ids of all that are open now, and with the id of that row. */
  onExpand?: ((expanded: string[], id: string) => void) | undefined;
  /** The ids of the columns that are hidden. Left out, the table keeps them. See `hideable`. */
  hidden?: readonly string[] | undefined;
  /** Those that are hidden at first, while the table keeps them. */
  defaultHidden?: readonly string[];
  /** A column was hidden or shown again. Called with the ids of all that are hidden now. */
  onHide?: ((hidden: string[]) => void) | undefined;
  /** Shown when there are no rows: an `Empty`. */
  empty?: ReactNode;
};
