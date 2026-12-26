/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';
import type { Column } from '#ui';
import { useKept, useNow } from '#ui/internal';

import type { FileColumn } from './fileColumns';
import { FileRow, type FileActs } from './fileRow';
import { formatBytes, formatModified, type FileItem } from './files';

type Options<T extends FileItem> = {
  /** The columns as the app gave them, and as those of a table. */
  columns: readonly FileColumn<T>[];
  shown: readonly Column<T>[];
  locale: string;
  isTile: boolean;
  /** The file that Tab leads to. */
  here: string | undefined;
  /** Undefined where files cannot be chosen. */
  chosen: ReadonlySet<string> | undefined;
  dragged: ReadonlySet<string>;
  /** The folder that a drag is over. */
  over: string | undefined;
  renaming: string | undefined;
  canOpen: boolean;
  hasMenu: boolean;
  acts: FileActs;
};

/** Draws the files of a FileBrowser, and of thousands only those that changed. */
export function useFileRows<T extends FileItem>(options: Options<T>): (item: T) => ReactNode {
  const { columns, shown, locale, isTile, here, chosen, dragged, over, renaming } = options;
  const { canOpen, hasMenu } = options;
  const now = useNow(options.acts);
  const kept = useKept();
  const shape = shown.map(({ id, end = false }) => `${id} ${String(end)}`).join('\n');
  return (item) => {
    const { id, name, kind, src, size, modified, marks, busy, progress } = item;
    // A cell of the app may say anything. What the two of our own say is in `size` and `modified`
    const own = isTile
      ? []
      : columns.map((column) => (typeof column === 'object' ? column.cell(item) : undefined));
    const is = {
      isTile,
      isHere: id === here,
      isSelected: chosen?.has(id),
      isDragged: dragged.has(id),
      isOver: over === id,
      isRenaming: renaming === id,
      canOpen,
      hasMenu,
    };
    const file = [name, kind, src, size, Number(modified) || modified, marks, busy, progress];
    return kept(id, [shape, locale, ...Object.values(is), ...file, ...own], () => {
      const cells = shown.map(({ id: column, end = false, cell }, at) => ({
        id: column,
        end,
        content: typeof columns[at] === 'object' ? own[at] : cell(item),
      }));
      const detail = [
        formatModified(modified, locale),
        size === undefined ? '' : formatBytes(size, locale),
      ];
      return (
        <FileRow
          item={item}
          {...is}
          cells={isTile ? [] : cells}
          detail={detail.filter((text) => text !== '').join(' · ')}
          now={now}
        />
      );
    });
  };
}
