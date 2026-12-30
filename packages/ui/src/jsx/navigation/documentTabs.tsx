/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CloseIcon, EllipsisIcon } from '#icons';
import { useContext, useLayoutEffect, useRef, useState, type ReactNode } from '#jsx';

import {
  dragHandle,
  dragItem,
  dragList,
  moveItems,
  type DragOptions,
  type DragTransfer,
} from '../../drag/index';
import { cx } from '../../shared/dom';
import { onTabKey, type KeyEvent } from '../../shared/keys';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { ariaBool } from '../lib/aria';
import { DragArea } from '../lists/dragArea';
import { DragMenu } from '../lists/dragMenu';
import { DragContext, NOTHING, NOWHERE } from '../lists/useDragArea';
import { MenuBody, MenuDetails, MenuItem, MenuSeparator } from '../overlays/menu';
import { showTab, wheelAlong } from './documentTabsScroll';
import { panelId, tabId } from './tabIds';
import { enTabs } from './wordsTabs';

import b from '../../shared/button.module.css';
import s from './documentTabs.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTabs);

export type DocumentTab = {
  /** Tells the tabs apart. */
  id: string;
  /** Its name, such as that of the file. A long one ends with dots, and the tooltip has all of it. */
  title: string;
  /** Before the title. */
  icon?: ReactNode;
  /** Marks it with a dot: closing it now would lose something. */
  unsaved?: boolean | undefined;
};

export type DocumentTabsProps<T extends DocumentTab> = {
  /** Ties the tabs to their `TabPanel`: the same `id` there as `tabs`. In a `DragArea` also the id of the list. */
  id: string;
  /** What is open in it, for screen readers: `Open files`. */
  label: string;
  /** What is open, in the order of the tabs. */
  items: readonly T[];
  /** The id of the tab that shows. */
  value: string | undefined;
  /** Another tab was chosen. Called with its id. */
  onChange: (id: string) => void;
  /**
   * Called when a tab should close: ask first when it is `unsaved`. `next` is the tab to show then,
   * and undefined after the last one. Left out, the tabs cannot be closed.
   */
  onClose?: (id: string, next: string | undefined) => void;
  /**
   * Called with all of them, in the new order. For tabs that also go to other rows, leave it out, and
   * put all rows in one `DragArea`.
   */
  onOrder?: (items: T[]) => void;
  /** Lets tabs go to other windows of your app, and come from them. In a `DragArea`, give it to that. */
  transfer?: DragTransfer;
  className?: string | undefined;
};

/** The tab to select once `id` is gone: the one that takes its place, or the last one. */
function nextWithout(
  items: readonly DocumentTab[],
  id: string,
  selected: string | undefined,
): string | undefined {
  if (id !== selected) return selected;
  const at = items.findIndex((item) => item.id === id);
  return (items[at + 1] ?? items[at - 1])?.id;
}

function Row<T extends DocumentTab>(props: DocumentTabsProps<T>) {
  const { id: own, label, items, value: selected, onChange, onClose, className } = props;
  const words = useWords();
  const area = useContext(DragContext);
  const canMove = area !== NOTHING;
  const listRef = useRef<HTMLDivElement>(null);
  const [choices, setChoices] = useState(NOWHERE);
  /** The tab that was closed with the keys: the focus went with it. */
  const closingRef = useRef<string | undefined>(undefined);
  const current = items.find(({ id }) => id === selected);
  // With none selected, the Tab key still has to get in
  const entry = (current ?? items[0])?.id;

  useLayoutEffect(() => (listRef.current === null ? undefined : wheelAlong(listRef.current)), []);
  useLayoutEffect(() => {
    if (listRef.current !== null) showTab(listRef.current);
  }, [selected, items.length]);
  useLayoutEffect(() => {
    if (closingRef.current === undefined || items.some(({ id }) => id === closingRef.current))
      return;
    closingRef.current = undefined;
    // Unless the app has put it somewhere else
    if (document.activeElement !== null && document.activeElement !== document.body) return;
    listRef.current?.querySelector<HTMLElement>('[role="tab"][tabindex="0"]')?.focus();
  }, [items]);

  const close = (id: string): void => onClose?.(id, nextWithout(items, id, selected));
  const onKeyDown = (id: string, e: KeyEvent): void => {
    const isPlain = !e.altKey && !e.ctrlKey && !e.metaKey;
    if (isPlain && e.key === 'Delete' && onClose !== undefined) {
      e.preventDefault();
      closingRef.current = id;
      close(id);
    } else if (isPlain && (e.key === 'Enter' || e.key === ' ')) {
      // Not also a scroll of the page
      e.preventDefault();
      onChange(id);
    } else onTabKey(e);
  };
  const shortcuts = [
    ...(onClose === undefined ? [] : ['Delete']),
    ...(canMove ? ['Shift+ArrowLeft', 'Shift+ArrowRight'] : []),
  ].join(' ');
  const ask = (): void => {
    if (current !== undefined) setChoices(area.choices(current.id));
  };
  const hasPlaces =
    choices.previous || choices.next || choices.newWindow || choices.others.length > 0;
  return (
    <div className={cx(s['row'], className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className={s['list']}
        {...(canMove ? dragList(own, label) : {})}
      >
        {items.map(({ id, title, icon, unsaved }) => (
          <div
            key={id}
            role="presentation"
            className={cx(s['item'], id === selected && s['is-selected'])}
            onMouseDown={(e: { button: number; preventDefault: () => void }) => {
              // The wheel button closes, and must not start to scroll
              if (e.button === 1 && onClose !== undefined) e.preventDefault();
            }}
            onAuxClick={(e: { button: number }) => {
              if (e.button === 1) close(id);
            }}
            {...(canMove ? dragItem(id, { title }) : {})}
          >
            {/* Not a button: Firefox drags none */}
            <div
              role="tab"
              id={tabId(own, id)}
              aria-selected={ariaBool(id === selected)}
              aria-controls={id === selected ? panelId(own) : undefined}
              aria-keyshortcuts={shortcuts === '' ? undefined : shortcuts}
              tabIndex={id === entry ? 0 : -1}
              title={title}
              className={s['tab']}
              onClick={() => onChange(id)}
              onKeyDown={(e: KeyEvent) => onKeyDown(id, e)}
              {...(canMove ? dragHandle(title, { large: true, shift: true }) : {})}
            >
              {icon === undefined ? null : <span className={s['icon']}>{icon}</span>}
              <span className={s['title']}>
                {title}
                {unsaved === true ? (
                  <VisuallyHidden>{` ${words.unsavedTab}`}</VisuallyHidden>
                ) : null}
              </span>
            </div>
            {unsaved === true ? <span className={s['dot']} /> : null}
            {onClose === undefined ? null : (
              // A row of tabs holds only tabs: who does not see this one has Delete and the menu
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                title={words.closeTab(title)}
                className={s['close']}
                onClick={() => close(id)}
              >
                <Icon name={CloseIcon} />
              </button>
            )}
          </div>
        ))}
      </div>
      {current === undefined || (onClose === undefined && !canMove) ? null : (
        <MenuDetails floats="end">
          <summary
            className={b['icon-btn']}
            title={words.tabActions(current.title)}
            aria-label={words.tabActions(current.title)}
            aria-haspopup="menu"
            onFocus={ask}
            onPointerDown={ask}
            onClick={ask}
          >
            <Icon name={EllipsisIcon} />
          </summary>
          <MenuBody aria-label={words.tabActions(current.title)}>
            <DragMenu choices={choices} go={(step) => void area.move(current.id, step)} />
            {hasPlaces && onClose !== undefined ? <MenuSeparator /> : null}
            {onClose === undefined ? null : (
              <MenuItem title={words.closeTab(current.title)} onClick={() => close(current.id)} />
            )}
          </MenuBody>
        </MenuDetails>
      )}
    </div>
  );
}

/**
 * The files or pages that the user has open, one of them in sight: each can be closed, and put in
 * another place. For the fixed views of a page there is `Tabs`.
 */
export function DocumentTabs<T extends DocumentTab>(props: DocumentTabsProps<T>) {
  const { items, onOrder, transfer } = props;
  if (onOrder === undefined && transfer === undefined) return <Row {...props} />;
  const onMove: DragOptions['onMove'] = (move) => onOrder?.(moveItems(items, move));
  return (
    <DragArea onMove={onMove} {...(transfer === undefined ? {} : { transfer })}>
      <Row {...props} />
    </DragArea>
  );
}
