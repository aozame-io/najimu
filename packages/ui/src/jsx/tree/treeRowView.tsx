/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** How the rows of a tree look: an item, and what an open one says while its content is not there. */
import { safeHref } from '#core/internal';
import { ChevronRightIcon } from '#icons';
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { sizeClass } from '../../shared/look';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { depthIn, depthOf, type Shown, type TreeItem } from './treeNav';
import type { RowState } from './treeRows';

import b from '../../shared/button.module.css';
import s from './treeItems.module.css';

/** What there is to know about a row when you draw its content. */
export type TreeRow<T extends TreeItem = TreeItem> = {
  /** The item of the row. */
  item: T;
  /** How deep it is, from 1. */
  level: number;
  /** Whether the items below it show. */
  open: boolean;
  /** Whether it is the chosen one. */
  selected: boolean;
  /** Whether the Tab key comes to this row. Give the buttons in the others `tabIndex={-1}`. */
  current: boolean;
};

/** What shows in an open item whose content is not there. `lib/treeLoad.tsx` makes it. */
export type TreeLines = {
  isLoading: (item: TreeItem) => boolean;
  hasFailed: (item: TreeItem) => boolean;
  /** The words, and the button that tries again. */
  draw: (item: TreeItem) => ReactNode;
};

type RowParts<T extends TreeItem> = {
  children?: ((row: TreeRow<T>) => ReactNode) | undefined;
  nameId?: ((item: T) => string) | undefined;
  lines?: TreeLines | undefined;
  /** The start of the ids in this tree. Undefined: something is chosen here, and a row is only that. */
  treeId?: string | undefined;
  /** The name of the button for the menu of an item. Undefined: there are none. */
  menuName?: ((title: string) => string) | undefined;
  /** What that button opens. */
  menuRole: 'menu' | 'dialog';
};

const indent = (depth: number): ReactNode => (
  <span style={{ width: `calc(${String(depth - 1)} * var(--najimu-space-xl))` }} />
);
/** Its dots are drawn in the CSS: there is one on each row, and an icon in it would double its time. */
const MENU = cx(b['icon-btn'], sizeClass('s'), s['menu']);
const titleOf = ({ label, title }: TreeItem): ReactNode => label ?? title;

/** The arrow, the icon and the title. */
const contentView = (
  shown: Shown,
  isOpen: boolean,
  [name, mark]: readonly [string | undefined, string | undefined],
  {
    isChoice,
    menuName,
    menuRole,
  }: { isChoice: boolean; menuName: string | undefined; menuRole: 'menu' | 'dialog' },
): ReactNode => {
  const { item } = shown;
  const words = (
    <>
      {item.icon === undefined ? null : <Icon name={item.icon} />}
      <span id={name} className={s['text']}>
        {titleOf(item)}
      </span>
      {/* Not seen, but in the words of the row: the title and the mark are two of them */}
      {item.mark === undefined ? null : ' '}
      {item.mark === undefined ? null : (
        <span id={mark} className={s['mark']}>
          {item.mark}
        </span>
      )}
    </>
  );
  return (
    <>
      {indent(depthOf(shown))}
      <span
        className={cx(s['arrow'], isOpen && s['is-open'])}
        data-arrow={item.children === undefined ? undefined : ''}
      >
        {item.children === undefined ? null : <Icon name={ChevronRightIcon} size="s" />}
      </span>
      {item.href === undefined || isChoice ? (
        words
      ) : (
        // The keys are on the row: Enter there presses it
        <a {...safeHref(item.href)} className={s['link']} tabIndex={-1}>
          {words}
        </a>
      )}
      {isChoice || (item.actions === undefined && menuName === undefined) ? null : (
        <span className={s['actions']} data-actions="">
          {item.actions}
          {menuName === undefined ? null : (
            <button
              type="button"
              className={MENU}
              data-menu=""
              title={menuName}
              aria-label={menuName}
              aria-haspopup={menuRole}
              aria-expanded="false"
            />
          )}
        </span>
      )}
    </>
  );
};

/** A heading, and the rows under it: a group with a name, as a `tree` may only hold rows and groups. */
export const sectionView = (item: TreeItem, treeId: string, rows: ReactNode): ReactNode => {
  const id = `${treeId}-${encodeURIComponent(item.id)}`;
  return (
    <li key={`section ${item.id}`} className={s['section']} role="none">
      <div id={id} className={s['heading']} role="none">
        {item.icon === undefined ? null : <Icon name={item.icon} />}
        <span className={s['text']}>{titleOf(item)}</span>
        {item.mark === undefined ? null : <span className={s['mark']}>{item.mark}</span>}
      </div>
      <ul
        className={s['tree']}
        role="group"
        {...(item.name === undefined ? { 'aria-labelledby': id } : { 'aria-label': item.name })}
      >
        {rows}
      </ul>
    </li>
  );
};

/** The words in an open item, below those that are in it. */
const lineView = (depth: number, words: ReactNode): ReactNode => (
  <>
    {indent(depth)}
    <span className={s['arrow']} />
    {words}
  </>
);
const LINE = cx(s['row'], s['item'], s['is-line']);

/** Why the content of an item did not come. A row, so that the arrows reach it and Enter tries again. */
export const failedView = (
  shown: Shown,
  current: boolean,
  lines: TreeLines | undefined,
): ReactNode => (
  <li
    key={shown.id}
    className={LINE}
    role="treeitem"
    aria-level={shown.level}
    aria-posinset={shown.place}
    aria-setsize={shown.count}
    aria-selected="false"
    tabIndex={current ? 0 : -1}
    data-item={shown.id}
  >
    {lineView(depthOf(shown), lines?.draw(shown.item))}
  </li>
);

export function rowView<T extends TreeItem>(
  shown: Shown<T>,
  state: RowState,
  { children, nameId, lines, treeId, menuName, menuRole }: RowParts<T>,
): ReactNode {
  const { id, item, level, place, count } = shown;
  const own = children?.({ item, level, ...state });
  const isPlain = children === undefined;
  // The name of a row is what is in it, but not the names of its buttons
  const start = `${treeId ?? ''}-${encodeURIComponent(id)}`;
  const menu = item.menu === false ? undefined : menuName?.(item.title);
  const hasButtons = item.actions !== undefined || menu !== undefined;
  const isNamed = isPlain && treeId !== undefined && item.name === undefined && hasButtons;
  const isHeading = item.section === true;
  const name = isNamed ? start : undefined;
  const mark = isNamed && item.mark !== undefined ? `${start}-mark` : undefined;
  return (
    <li
      key={id}
      className={cx(
        s['row'],
        isPlain && s['item'],
        isPlain && isHeading && s['is-heading'],
        isPlain && state.selected && s['is-selected'],
      )}
      role="treeitem"
      aria-level={level}
      aria-posinset={place}
      aria-setsize={count}
      aria-expanded={item.children === undefined ? undefined : ariaBool(state.open)}
      aria-selected={isHeading ? undefined : ariaBool(state.selected)}
      aria-busy={lines?.isLoading(item) === true ? 'true' : undefined}
      aria-label={item.name}
      aria-labelledby={nameId?.(item) ?? (mark === undefined ? name : `${start} ${mark}`)}
      tabIndex={state.current ? 0 : -1}
      data-item={id}
    >
      {isPlain
        ? contentView(shown, state.open, [name, mark], {
            isChoice: treeId === undefined,
            menuName: menu,
            menuRole,
          })
        : own}
    </li>
  );
}

/** The words in an open item whose content is on its way. Nothing to press, so the arrows pass it. */
export const loadingView = (shown: Shown, lines: TreeLines): ReactNode => (
  <li key={`loading ${shown.id}`} className={LINE} role="none">
    {lineView(depthIn(shown), lines.draw(shown.item))}
  </li>
);
