import { cx, h, type Attrs, type Child } from '../shared/dom';

import s from '../shared/table.module.css';

/**
 * Rows of the same kind: a `<thead>` and `<tbody>`s, made with `h`. The first cell of a row is a
 * `<th scope="row">` when it names the row. `class` and other attributes go to the box that scrolls.
 */
export function table(
  {
    label,
    narrow = 'scroll',
    compact = false,
    ...attrs
  }: Attrs & {
    /** What the rows are, for screen readers. */
    label: string;
    /**
     * Where there is no room for the columns: `scroll` moves the table sideways, `stack` puts the cells of
     * a row below each other. For `stack`, write the name of the column on each `<td>` as `data-label`.
     */
    narrow?: 'scroll' | 'stack';
    /** Rows that are less high, for a panel with little room. On a touch screen they stay as high as others. */
    compact?: boolean;
  },
  ...children: Child[]
): HTMLElement {
  return h(
    'div',
    {
      role: 'region',
      'aria-label': label,
      tabindex: '0',
      ...attrs,
      class: cx(
        s['scroll'],
        narrow === 'stack' && s['stacks'],
        compact && s['is-compact'],
        attrs['class'],
      ),
    },
    h('table', { class: s['table'], 'aria-label': label }, ...children),
  );
}

/** A row that names the ones below it. Give each section a `<tbody>` of its own, with this as its first row. */
export function tableSection(
  {
    columns,
    nested = false,
    ...attrs
  }: Attrs & {
    /** How many columns the table has. */
    columns: number;
    /** For a part of a section. */
    nested?: boolean;
  },
  ...children: Child[]
): HTMLTableRowElement {
  return h(
    'tr',
    { ...attrs, class: cx(s['section'], nested && s['is-nested'], attrs['class']) },
    h('th', { scope: 'rowgroup', colspan: columns }, ...children),
  );
}
