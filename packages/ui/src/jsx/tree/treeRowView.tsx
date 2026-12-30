/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
/** How the rows of a tree look: an item, and what an open one says while its content is not there. */
import { safeHref } from '#core/internal';
import { ChevronRightIcon } from '#icons';
import type { ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import type { Shown, TreeItem } from './treeNav';
import type { RowState } from './treeRows';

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
};

const indent = (level: number): ReactNode => (
  <span style={{ width: `calc(${String(level - 1)} * var(--najimu-space-xl))` }} />
);

/** The arrow, the icon and the title. */
const contentView = (
  { item, level, open }: TreeRow,
  [name, mark]: readonly [string | undefined, string | undefined],
  isChoice: boolean,
): ReactNode => {
  const words = (
    <>
      {item.icon === undefined ? null : <Icon name={item.icon} />}
      <span id={name} className={s['text']}>
        {item.title}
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
      {indent(level)}
      <span
        className={cx(s['arrow'], open && s['is-open'])}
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
      {item.actions === undefined || isChoice ? null : (
        <span className={s['actions']} data-actions="">
          {item.actions}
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
        <span className={s['text']}>{item.title}</span>
        {item.mark === undefined ? null : <span className={s['mark']}>{item.mark}</span>}
      </div>
      <ul className={s['tree']} role="group" aria-labelledby={id}>
        {rows}
      </ul>
    </li>
  );
};

/** The words in an open item, below those that are in it. */
const lineView = (level: number, words: ReactNode): ReactNode => (
  <>
    {indent(level)}
    <span className={s['arrow']} />
    {words}
  </>
);
const LINE = cx(s['row'], s['item'], s['is-line']);

/** Why the content of an item did not come. A row, so that the arrows reach it and Enter tries again. */
export const failedView = (
  { id, item, level, place, count }: Shown,
  current: boolean,
  lines: TreeLines | undefined,
): ReactNode => (
  <li
    key={id}
    className={LINE}
    role="treeitem"
    aria-level={level}
    aria-posinset={place}
    aria-setsize={count}
    aria-selected="false"
    tabIndex={current ? 0 : -1}
    data-item={id}
  >
    {lineView(level, lines?.draw(item))}
  </li>
);

export function rowView<T extends TreeItem>(
  { id, item, level, place, count }: Shown<T>,
  state: RowState,
  { children, nameId, lines, treeId }: RowParts<T>,
): ReactNode {
  const own = children?.({ item, level, ...state });
  const isPlain = children === undefined;
  // The name of a row is what is in it, but not the names of its buttons
  const start = `${treeId ?? ''}-${encodeURIComponent(id)}`;
  const isNamed = isPlain && treeId !== undefined && item.actions !== undefined;
  const name = isNamed ? start : undefined;
  const mark = isNamed && item.mark !== undefined ? `${start}-mark` : undefined;
  return (
    <li
      key={id}
      className={cx(s['row'], isPlain && s['item'], isPlain && state.selected && s['is-selected'])}
      role="treeitem"
      aria-level={level}
      aria-posinset={place}
      aria-setsize={count}
      aria-expanded={item.children === undefined ? undefined : ariaBool(state.open)}
      aria-selected={ariaBool(state.selected)}
      aria-busy={lines?.isLoading(item) === true ? 'true' : undefined}
      aria-labelledby={nameId?.(item) ?? (mark === undefined ? name : `${start} ${mark}`)}
      tabIndex={state.current ? 0 : -1}
      data-item={id}
    >
      {isPlain ? contentView({ item, level, ...state }, [name, mark], treeId === undefined) : own}
    </li>
  );
}

/** The words in an open item whose content is on its way. Nothing to press, so the arrows pass it. */
export const loadingView = ({ id, item, level }: Shown, lines: TreeLines): ReactNode => (
  <li key={`loading ${id}`} className={LINE} role="none">
    {lineView(level + 1, lines.draw(item))}
  </li>
);
