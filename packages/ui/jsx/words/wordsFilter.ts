/** The words of what narrows a list or a table, and of the rows and columns of one. They are part of `Words` (./words.ts). */
export type FilterWords = {
  /** The button over a table that chooses the columns to show, and the name of the last row. */
  columns: string;
  sum: string;
  /** The field over a long list of choices, and its name: `Find: Filter by Status`. */
  find: string;
  findIn: (name: string) => string;
  /** FilterBar: all filters under one button, and what it says with some on: `Filters (2)`. */
  filters: string;
  filtersOn: (count: number) => string;
  /** What closes them, and shows what is left: `Show 12 results`. */
  showFound: (count: number) => string;
  /** A range of days with one end. */
  sinceDay: (day: string) => string;
  untilDay: (day: string) => string;
};

export const enFilter: FilterWords = {
  columns: 'Columns',
  sum: 'Total',
  find: 'Find',
  findIn: (name) => `Find: ${name}`,
  filters: 'Filters',
  filtersOn: (count) => `Filters (${String(count)})`,
  showFound: (count) => (count === 1 ? 'Show 1 result' : `Show ${String(count)} results`),
  sinceDay: (day) => `From ${day}`,
  untilDay: (day) => `Until ${day}`,
};

export const jaFilter: FilterWords = {
  columns: '表示する列',
  sum: '合計',
  find: '探す',
  findIn: (name) => `探す: ${name}`,
  filters: '絞り込み',
  filtersOn: (count) => `絞り込み (${String(count)})`,
  showFound: (count) => `${String(count)} 件を表示`,
  sinceDay: (day) => `${day}から`,
  untilDay: (day) => `${day}まで`,
};

export const zhHansFilter: FilterWords = {
  columns: '显示的列',
  sum: '合计',
  find: '查找',
  findIn: (name) => `查找：${name}`,
  filters: '筛选',
  filtersOn: (count) => `筛选 (${String(count)})`,
  showFound: (count) => `显示 ${String(count)} 条结果`,
  sinceDay: (day) => `${day}起`,
  untilDay: (day) => `截至${day}`,
};
