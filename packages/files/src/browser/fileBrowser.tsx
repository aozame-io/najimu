/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useRef, useState, type ReactNode } from '#jsx';
import { useLocale, ContextMenu, VisuallyHidden, Skeleton, type Sort } from '#ui';
import {
  enCommon,
  cx,
  startingWith,
  takeKey,
  type ListKeyEvent,
  createTyped,
  MoreRow,
  isBusy,
  isShown,
  type MoreProps,
} from '#ui/internal';

import type { DroppedFile } from './droppedFiles';
import { choose, placeForKey, type Choosing } from './fileChoices';
import { columnsOf, type FileColumn } from './fileColumns';
import { FileHead } from './fileHead';
import { sortFiles, type FileItem } from './files';
import { useFileDrag, WHOLE } from './useFileDrag';
import { useFileMenu } from './useFileMenu';
import { useFileRows } from './useFileRows';
import { useLostFocus } from './useLostFocus';
import { enFiles } from './wordsFiles';

import s from './fileBrowser.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFiles);

export type FileBrowserProps<T extends FileItem> = MoreProps & {
  /** What the files are, for screen readers: the name of the folder. */
  label: string;
  /** What is in the folder that is open: files, and the folders in it (`kind: 'folder'`). */
  items: readonly T[];
  /** Rows with columns, or tiles with pictures. */
  view?: 'list' | 'tiles';
  /** A file or a folder is opened: with a press on its name, a double click, Enter or a tap. */
  onOpen?: ((item: T) => void) | undefined;
  /** The ids of the chosen files. With `onSelect`, each one has a checkbox. */
  selected?: readonly string[];
  /** Called with the ids of all that are chosen now. */
  onSelect?: ((selected: string[]) => void) | undefined;
  /** The columns of the list after the name. */
  columns?: readonly FileColumn<T>[];
  /** Left out, the browser keeps the order the user asks for. `null`: none, `items` are in order. */
  sort?: Sort | null | undefined;
  /** The order at first, while the browser keeps it: by name when it is left out. */
  defaultSort?: Sort;
  /** The person asked for another order. */
  onSort?: ((sort: Sort) => void) | undefined;
  /**
   * The actions for a file: `MenuItem`s. They open with the button at its end and with a right click.
   * For a file that is one of several chosen ones, `items` are all of them.
   */
  menu?: ((items: T[]) => ReactNode) | undefined;
  /** Files are dragged into a folder of the list. Offer the same in the `menu`: not everyone drags. */
  onMove?: ((items: T[], folder: T) => void) | undefined;
  /**
   * Files were dropped from the computer, on the list or on a folder in it. Those of a dropped folder
   * come one by one, with the path they had in it.
   */
  onFiles?: ((files: DroppedFile[], folder: T | undefined) => void) | undefined;
  /** A file got a new name. With it, F2 turns the name into a field. */
  onRename?: ((item: T, name: string) => void) | undefined;
  /** The id of the file whose name is a field now, to start it from the `menu`. */
  renaming?: string | undefined;
  /** The field of a name is opened (its id) or is done with (`undefined`). */
  onRenaming?: ((id: string | undefined) => void) | undefined;
  /** The Delete key was pressed on a chosen file. Ask first, or offer a way back. */
  onDelete?: ((items: T[]) => void) | undefined;
  /** Shown when there are no files: an `Empty`. */
  empty?: ReactNode;
  /** The language of the dates, the sizes and the order: `ja`. Left out, it is that of the provider. */
  locale?: string;
  className?: string | undefined;
};

const WAITING = [0, 1, 2];
const BY_NAME: Sort = { column: 'name', direction: 'ascending' };

/**
 * The files and folders of a storage, as rows or as tiles. A press chooses one, Shift and Ctrl choose
 * more, a double click or a press on the name opens it. The arrows, Enter, Space, F2, Delete and the
 * first letters do the same. It keeps nothing and sends nothing: the app does.
 */
export function FileBrowser<T extends FileItem>(props: FileBrowserProps<T>) {
  const { label, view = 'list', onOpen, selected = [], onSelect, menu, empty } = props;
  const { columns = ['modified', 'size'] } = props;
  const { onLoadMore, more, loading, error, onRetry, noMore, onRename, onDelete } = props;
  const parts: MoreProps = { onLoadMore, more, loading, error, onRetry, noMore };
  const words = useWords();
  const locale = useLocale(props.locale);
  const [ownSort, setOwnSort] = useState(props.defaultSort ?? BY_NAME);
  const [ownRenaming, setOwnRenaming] = useState<string | undefined>(undefined);
  const [at, setAt] = useState<string | undefined>(undefined);
  const [said, setSaid] = useState('');
  const anchorRef = useRef<string | undefined>(undefined);
  const typedRef = useRef(createTyped());

  const shown = columnsOf<T>(columns, words, locale);
  const sort = props.sort === undefined ? ownSort : props.sort;
  const own = columns.filter((column) => typeof column === 'object');
  const items = sortFiles(props.items, sort, locale, own);
  const order = items.map(({ id }) => id);
  const here = at !== undefined && order.includes(at) ? at : order[0];
  const renaming = props.renaming ?? ownRenaming;
  const isTiles = view === 'tiles';
  const chosen = new Set(selected);

  /** All chosen files when this is one of them, else this one alone. */
  const withChosen = (id: string): T[] =>
    items.filter((item) => (chosen.has(id) ? chosen.has(item.id) : item.id === id));
  const select = (id: string, how: Choosing): void => {
    if (onSelect === undefined) return;
    const next = choose(order, { selected, anchor: anchorRef.current }, id, how);
    anchorRef.current = next.anchor;
    onSelect([...next.selected]);
  };
  const { listRef, rowOf, askedFor, ask } = useFileMenu(
    menu === undefined
      ? undefined
      : (id) => {
          // What the menu is for is seen: a file beside the chosen ones is chosen alone
          setAt(id);
          if (!chosen.has(id)) select(id, 'only');
        },
  );
  useLostFocus(listRef, order, here);
  const { signRef, ...drag } = useFileDrag<T>({
    items,
    takenWith: ({ id }) => withChosen(id),
    onMove: props.onMove,
    onFiles: props.onFiles,
  });

  const go = (id: string | undefined): void => {
    if (id === undefined) return;
    setAt(id);
    rowOf(id)?.focus();
  };
  const rename = (id: string | undefined): void => {
    setOwnRenaming(id);
    props.onRenaming?.(id);
  };
  const across = (): { columns: number; rtl: boolean } => {
    const rows = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-file]') ?? [])];
    const inFirst = rows.findIndex((row) => row.offsetTop !== rows[0]?.offsetTop);
    return {
      columns: isTiles ? Math.max(inFirst === -1 ? rows.length : inFirst, 1) : 1,
      rtl: listRef.current !== null && getComputedStyle(listRef.current).direction === 'rtl',
    };
  };
  const onKey = (e: ListKeyEvent, item: T): void => {
    const { id } = item;
    const isWithCtrl = e.ctrlKey || e.metaKey;
    const to = placeForKey(e.key, order.indexOf(id), { count: order.length, ...across() });
    if (e.altKey) return;
    if (to !== undefined && !isWithCtrl) {
      const next = order[to];
      if (next !== undefined && e.shiftKey) {
        anchorRef.current ??= id;
        select(next, 'range');
      }
      go(next);
    } else if (e.key === 'a' && isWithCtrl && onSelect !== undefined) onSelect([...order]);
    else if (e.key === ' ' && onSelect !== undefined) select(id, e.shiftKey ? 'range' : 'toggle');
    else if (e.key === 'Escape' && selected.length > 0) onSelect?.([]);
    // A Mac has no Delete key of its own: Cmd and Backspace there
    else if (e.key === 'Delete' || (e.key === 'Backspace' && e.metaKey)) onDelete?.(withChosen(id));
    else if (isWithCtrl) return;
    else if (e.key === 'Enter' && onOpen !== undefined) {
      if (item.busy !== true) onOpen(item);
    } else if (e.key === 'F2' && onRename !== undefined) rename(id);
    else if (e.key.length === 1 && e.key !== ' ') {
      const names = items.map((one) => ({ id: one.id, title: one.name }));
      go(startingWith(names, id, typedRef.current.add(e.key)));
    } else return;
    takeKey(e);
  };
  const sortBy = (column: string): void => {
    const isTurned = sort?.column === column && sort.direction === 'ascending';
    const next: Sort = { column, direction: isTurned ? 'descending' : 'ascending' };
    setOwnSort(next);
    const title = shown.find(({ id }) => id === column)?.title ?? words.fileName;
    setSaid(words.sortedBy(title, next.direction));
    props.onSort?.(next);
  };

  /** The file as it is now: a row that was not drawn again may have an older one. */
  const withItem = (id: string, act: (item: T) => void): void => {
    const item = items.find((one) => one.id === id);
    if (item !== undefined) act(item);
  };
  const row = useFileRows<T>({
    columns,
    shown,
    locale,
    here,
    isTile: isTiles,
    chosen: onSelect === undefined ? undefined : chosen,
    dragged: new Set(drag.dragged.map(({ id }) => id)),
    over: drag.over,
    renaming: onRename === undefined ? undefined : renaming,
    canOpen: onOpen !== undefined,
    hasMenu: menu !== undefined,
    acts: {
      here: setAt,
      open: (id) => withItem(id, (item) => onOpen?.(item)),
      choose: (id, how) => {
        setAt(id);
        select(id, how);
      },
      key: (id, e) => withItem(id, (item) => onKey(e, item)),
      press: (id, e) => withItem(id, (item) => drag.start(e, item)),
      rename: (id, name, isByKey) => {
        rename(undefined);
        if (isByKey) go(id);
        if (name !== undefined) withItem(id, (item) => onRename?.(item, name));
      },
      menu: ask,
      isDragEnding: drag.isEnding,
      isChoosing: () => selected.length > 0,
    },
  });
  const isWaiting = isBusy(parts);
  const isEmpty = items.length === 0;
  const list = (
    <div ref={listRef} tabIndex={-1}>
      {isEmpty ? null : (
        <div
          role="grid"
          aria-label={label}
          aria-multiselectable={onSelect === undefined ? undefined : 'true'}
          className={isTiles ? s['tiles'] : s['list']}
          // The rows take these widths too (subgrid): the box, the name, the columns, the button
          style={{
            gridTemplateColumns: isTiles
              ? undefined
              : `[box] auto [main] minmax(0, 1fr) repeat(${String(shown.length)}, auto) [more] auto`,
          }}
        >
          {isTiles ? null : (
            <FileHead
              columns={shown}
              sort={sort}
              onSort={sortBy}
              isChoosing={onSelect !== undefined}
              hasMenu={menu !== undefined}
            />
          )}
          <div role="rowgroup" className={s['rows']}>
            {items.map(row)}
          </div>
        </div>
      )}
      {isEmpty && isWaiting ? WAITING.map((line) => <Skeleton key={line} height="40px" />) : null}
      {isEmpty && !isWaiting && !isShown(error) ? empty : null}
    </div>
  );
  return (
    <div
      className={cx(s['browser'], drag.dragged.length > 0 && s['is-moving'], props.className)}
      aria-busy={isWaiting ? 'true' : undefined}
      {...drag.outside}
    >
      {menu === undefined ? (
        list
      ) : (
        <ContextMenu
          label={words.fileActions(items.find(({ id }) => id === askedFor)?.name ?? '')}
          menu={askedFor === undefined ? null : menu(withChosen(askedFor))}
        >
          {list}
        </ContextMenu>
      )}
      <MoreRow {...parts} count={items.length} />
      <VisuallyHidden status>{said}</VisuallyHidden>
      {drag.over === WHOLE ? (
        <div className={s['drop']} aria-hidden="true">
          <span className={s['sign']}>{words.dropFiles}</span>
        </div>
      ) : null}
      {drag.dragged.length === 0 ? null : (
        <span ref={signRef} className={cx(s['sign'], s['is-moved'])} aria-hidden="true">
          {drag.dragged.length === 1
            ? drag.dragged[0]?.name
            : words.movingFiles(drag.dragged.length)}
        </span>
      )}
    </div>
  );
}
