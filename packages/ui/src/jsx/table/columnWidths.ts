/**
 * Keeps the columns of a table as wide as they are while its rows come and go: the browser makes them
 * as wide as what is in them needs, and that is only some of the rows.
 */

type Column = { col: HTMLElement; width: number };

function columnsOf(table: HTMLTableElement): Column[] {
  const cells = [...table.querySelectorAll(':scope > thead > tr:first-child > *')];
  const scale = table.getBoundingClientRect().width / table.offsetWidth || 1;
  return [...table.querySelectorAll<HTMLElement>(':scope > colgroup > col')].flatMap((col, at) => {
    const cell = cells[at];
    return cell === undefined ? [] : [{ col, width: cell.getBoundingClientRect().width / scale }];
  });
}

/** Lets the browser choose again. */
export function freeWidths(table: HTMLTableElement): void {
  table.querySelectorAll<HTMLElement>(':scope > colgroup > col').forEach((col) => {
    col.style.width = '';
  });
}

/** Keeps them as they are now. One that something longer made wider stays that wide. */
export function keepWidths(table: HTMLTableElement): void {
  const cols = [...table.querySelectorAll<HTMLElement>(':scope > colgroup > col')];
  // Another column came: each gets its share anew
  if (cols.some((col) => col.style.width === '')) freeWidths(table);
  columnsOf(table).forEach(({ col, width }) => {
    if (width > 0 && Math.abs(width - Number.parseFloat(col.style.width || '0')) > 0.5)
      col.style.width = `${String(width)}px`;
  });
}
