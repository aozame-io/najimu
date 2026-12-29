/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { EllipsisIcon } from '#icons';
import { useRef, type ReactNode } from '#jsx';
import { IconButton, ProgressCircle, Spinner } from '#ui';
import { checkedOf, cx, ariaBool, type ListKeyEvent } from '#ui/internal';

import { choosingOf, type Choosing } from './fileChoices';
import { FileRename } from './fileRename';
import type { FileItem } from './files';
import { FileThumbnail } from './fileThumbnail';
import type { PressEvent } from './useFileDrag';
import { enFiles } from './wordsFiles';

import s from './fileBrowser.module.css';

const useWords = /* @__PURE__ */ wordsOf(enFiles);

type FileCell = { id: string; end: boolean; content: ReactNode };

/** What is done with a file, by its id. */
export type FileActs = {
  /** The focus is on it. */
  here: (id: string) => void;
  open: (id: string) => void;
  choose: (id: string, how: Choosing) => void;
  key: (id: string, e: ListKeyEvent) => void;
  press: (id: string, e: PressEvent) => void;
  rename: (id: string, name: string | undefined, isByKey: boolean) => void;
  menu: (id: string, x: number, y: number) => void;
  isDragEnding: () => boolean;
  /** Whether any is chosen: a tap then chooses too. */
  isChoosing: () => boolean;
};

export type FileRowProps<T extends FileItem> = {
  item: T;
  isTile: boolean;
  /** Whether Tab leads to it. */
  isHere: boolean;
  /** Undefined where files cannot be chosen. */
  isSelected: boolean | undefined;
  isDragged: boolean;
  isOver: boolean;
  isRenaming: boolean;
  canOpen: boolean;
  /** Whether a file has actions. */
  hasMenu: boolean;
  cells: readonly FileCell[];
  /** What a tile or a narrow list shows below the name. */
  detail: string;
  /** Asked for when something is pressed: the row stays as it is while the list around it changes. */
  now: { readonly current: FileActs };
};

type RowKeyEvent = ListKeyEvent & { target: EventTarget | null; currentTarget: EventTarget | null };
type ClickEvent = Pick<MouseEvent, 'ctrlKey' | 'metaKey' | 'shiftKey' | 'detail' | 'target'>;

/** A file of a FileBrowser: a row of the list, or a tile. */
export function FileRow<T extends FileItem>(props: FileRowProps<T>) {
  const { item, isTile, isHere, isSelected, cells, detail, now } = props;
  const { id: file, name, kind, src, marks, busy = false, progress } = item;
  const words = useWords();
  /** What pressed last. Not every browser says it of a click. */
  const pointerRef = useRef('');
  const isWithShiftRef = useRef(false);
  const open = busy || !props.canOpen ? undefined : () => now.current.open(file);
  const onChoose = (how: Choosing): void => now.current.choose(file, how);
  const isTouch = (): boolean => pointerRef.current === 'touch';
  const onClick = (e: ClickEvent): void => {
    const isOwn = e.target instanceof Element && e.target.closest('button, input, a') === null;
    if (!isOwn || now.current.isDragEnding()) return;
    if (isTouch() && !(now.current.isChoosing() && isSelected !== undefined)) open?.();
    else if (isTouch()) onChoose('toggle');
    // The second press of a double click, which the three frameworks name differently
    else if (e.detail === 2) open?.();
    else if (isSelected !== undefined) onChoose(choosingOf(e));
  };
  return (
    <div
      role="row"
      data-file={item.id}
      className={cx(
        s['file'],
        isSelected === true && s['is-selected'],
        props.isDragged && s['is-dragged'],
        props.isOver && s['is-over'],
      )}
      tabIndex={isHere ? 0 : -1}
      aria-selected={isSelected === undefined ? undefined : ariaBool(isSelected)}
      aria-busy={busy ? 'true' : undefined}
      onFocus={() => now.current.here(file)}
      onClick={onClick}
      onKeyDown={(e: RowKeyEvent) => {
        // A press leaves the focus on the box or the name, and the keys go on from there. Only what
        // presses these themselves is theirs, and the button and the field keep all their keys
        const isOnPart =
          e.target instanceof Element && e.target.matches('[type="checkbox"], [title]');
        const isPress = e.key === ' ' || e.key === 'Enter';
        if (e.target === e.currentTarget || (isOnPart && !isPress)) now.current.key(file, e);
      }}
      onPointerDown={(e: PressEvent) => {
        pointerRef.current = e.pointerType;
        const isOther =
          e.target instanceof Element && e.target.closest('input, [data-more]') !== null;
        if (!isOther) now.current.press(file, e);
      }}
    >
      {isSelected === undefined ? null : (
        <div role="gridcell" className={s['box']}>
          <input
            type="checkbox"
            tabIndex={-1}
            aria-label={words.chooseFile(name)}
            checked={isSelected}
            onClick={(e: ClickEvent) => {
              isWithShiftRef.current = e.shiftKey;
            }}
            onChange={(e: { target: EventTarget | null }) =>
              onChoose(isWithShiftRef.current && checkedOf(e) ? 'range' : 'toggle')
            }
          />
        </div>
      )}
      <div role="rowheader" className={s['main']}>
        <span className={s['picture']}>
          <FileThumbnail name={name} kind={kind} src={src} size={isTile ? 'l' : 'm'} />
          {busy ? (
            <span className={s['busy']}>
              {progress === undefined ? (
                <Spinner label={words.sendingFile(name)} />
              ) : (
                <ProgressCircle label={words.sendingFile(name)} value={progress} max={1} />
              )}
            </span>
          ) : null}
        </span>
        <span className={s['text']}>
          {props.isRenaming ? (
            <FileRename
              name={name}
              onEnd={(next, isByKey) => now.current.rename(file, next, isByKey)}
            />
          ) : (
            <span className={s['line']}>
              {open === undefined ? (
                <span className={s['name']} title={name}>
                  {name}
                </span>
              ) : (
                // Enter on the row does the same, so Tab passes it over
                <button
                  type="button"
                  className={s['name']}
                  title={name}
                  tabIndex={-1}
                  onClick={(e: ClickEvent) => {
                    if (now.current.isDragEnding()) return;
                    const how = choosingOf(e);
                    if (isSelected !== undefined && how !== 'only') onChoose(how);
                    else open();
                  }}
                >
                  {name}
                </button>
              )}
              {marks === undefined ? null : <span className={s['marks']}>{marks}</span>}
            </span>
          )}
          {detail === '' ? null : <span className={s['detail']}>{detail}</span>}
        </span>
      </div>
      {cells.map(({ id, end, content }) => (
        <div key={id} role="gridcell" className={cx(s['cell'], end && s['is-end'])}>
          {content}
        </div>
      ))}
      {props.hasMenu ? (
        <div role="gridcell" className={s['more']}>
          <IconButton
            size="s"
            icon={<EllipsisIcon />}
            label={words.fileActions(name)}
            data-more=""
            tabIndex={isHere ? 0 : -1}
            aria-haspopup="menu"
            onClick={(e: { currentTarget: unknown }) => {
              if (!(e.currentTarget instanceof Element)) return;
              const { left, bottom } = e.currentTarget.getBoundingClientRect();
              now.current.menu(file, left, bottom);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
