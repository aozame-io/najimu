import type { Column } from '#ui';

import { formatBytes, formatModified, type FileItem } from './files';
import type { FileWords } from './wordsFiles';

/** `'modified'` and `'size'` are there already; a column of your own is that of a `DataTable`. */
export type FileColumn<T extends FileItem> = 'modified' | 'size' | Column<T>;

/** The columns of a FileBrowser as those of a table: the two that are there already get their cells. */
export const columnsOf = <T extends FileItem>(
  columns: readonly FileColumn<T>[],
  words: FileWords,
  locale: string,
): Column<T>[] =>
  columns.map((column): Column<T> => {
    if (column === 'modified')
      return {
        id: column,
        title: words.fileModified,
        sortable: true,
        cell: ({ modified }) => formatModified(modified, locale),
      };
    if (column === 'size')
      return {
        id: column,
        title: words.fileSize,
        sortable: true,
        end: true,
        cell: ({ size }) => (size === undefined ? '' : formatBytes(size, locale)),
      };
    return column;
  });
