/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { startingWith, takeKey, type ListKeyEvent } from '../select/listNav';
import { createTyped } from '../select/typed';
import { enCommon } from '../words/wordsCommon';
import { isInActions, watchTabKey } from './treeButtons';
import { treeMove, type Shown, type TreeItem } from './treeNav';
import { groupView, partView } from './treeParts';
import { createTreeRows, type Seen } from './treeRows';
import {
  failedView,
  loadingView,
  rowView,
  sectionView,
  type TreeLines,
  type TreeRow,
} from './treeRowView';
import { createGapWatch } from './treeSight';
import { useRowMenu, type TreeMenuProps } from './useRowMenu';

import s from './treeItems.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type TreeProps<T extends TreeItem = TreeItem> = TreeMenuProps<T> & {
  /** What is in it, for screen readers. */
  label: string;
  /** The items at the top, each with those below it. */
  items: readonly T[];
  /** The ids of the items that are open. */
  expanded: readonly string[];
  /** Gets what is open then, and the item that was opened or closed. Without it, all stays as it is. */
  onExpand?: ((expanded: string[], id: string) => void) | undefined;
  /** The id of the chosen item. */
  selected?: string | undefined;
  /** An item was pressed, or Enter or Space on it. */
  onSelect?: (id: string) => void;
  /** Whether a letter leads to the next item that starts with it. Not where letters are shortcuts. */
  letters?: boolean;
  /**
   * Draws the content of a row, in place of the arrow, the icon and the title. A link or a button in
   * it does its own work: Enter on the row presses the first one. Keep the function the same while
   * nothing changes, and the rows are not drawn again.
   */
  children?: ((row: TreeRow<T>) => ReactNode) | undefined;
  /** The id of what names a row, when `children` puts more in it than its name. */
  nameId?: ((item: T) => string) | undefined;
  /**
   * With more open rows than this, only those near what is in sight are on the page. Lower it where
   * drawing a row takes long. The search of the browser, and a printed page, then do not have the
   * others. 2,000, unless it is given.
   */
  wholeUpTo?: number | undefined;
  className?: string | undefined;
};

/** What only the parts around this one give. */
type Inner = {
  lines?: TreeLines | undefined;
  /** A press on the arrow only opens and closes: where a choice closes the tree, or changes a value. */
  opensByArrow?: boolean;
};

const ROW = '[role="treeitem"]';
const rowOf = (target: unknown): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>(ROW) : null;

/**
 * Things inside of things, such as folders. The arrows go through it: to the side they open and
 * close. For two levels that always show, a `NavList` with headings is easier. Thousands of items
 * are fine: those in sight come first, and the others right after. When more than `wholeUpTo` show,
 * only those near what is in sight are on the page: the search of the browser does not find the others,
 * so give it a field that filters.
 */
export function TreeRows<T extends TreeItem>(
  props: TreeProps<T> & Inner & { 'aria-busy'?: 'true' | undefined },
) {
  const { label, items, expanded, onExpand, selected, onSelect, letters = true } = props;
  const { children, nameId, menu, panel, wholeUpTo, className, lines } = props;
  const { actionsFor } = useWords();
  const treeId = useId();
  const treeRef = useRef<HTMLUListElement>(null);
  const typedRef = useRef(createTyped());
  const rows = useRef(createTreeRows<T, ReactNode>()).current;
  const gapWatch = useRef(createGapWatch()).current;
  /** Where the keys were, and what was chosen then: another choice takes the Tab key with it. */
  const [last, setLast] = useState<{ id: string; selected: string | undefined } | undefined>(
    undefined,
  );
  const [, setRound] = useState(0);
  const [seen, setSeen] = useState<readonly Seen[]>([]);
  const [isAll, setIsAll] = useState(false);
  /** The item the keys went to when it was not on the page yet. It gets the focus once it is. */
  const wantedRef = useRef<string | undefined>(undefined);
  const shown = rows.shown(items, expanded, lines?.hasFailed);
  const { list, open, placeOf } = shown;
  // What the Tab key comes to: where the keys were, what is chosen, or the first one
  const kept = last !== undefined && last.selected === selected ? last.id : undefined;
  const at = [kept, selected, list[0]?.id].find(
    (id) => id !== undefined && placeOf(id) !== undefined,
  );

  const rowFor = (id: string): HTMLElement | undefined =>
    [...(treeRef.current?.querySelectorAll<HTMLElement>(ROW) ?? [])].find(
      (row) => row.dataset['item'] === id,
    );
  useEffect(() => {
    if (wantedRef.current === undefined || wantedRef.current !== at) return;
    wantedRef.current = undefined;
    rowFor(at)?.focus();
  }, [at]);
  // The Tab key comes back to where the focus was, however it got there
  useEffect(() => {
    const tree = treeRef.current;
    const onFocus = ({ target }: Event): void => {
      const id = rowOf(target)?.dataset['item'];
      if (id !== undefined) setLast({ id, selected });
    };
    tree?.addEventListener('focusin', onFocus);
    return () => tree?.removeEventListener('focusin', onFocus);
  }, [selected]);
  useEffect(() => {
    const tree = treeRef.current;
    const onUse = ({ type, target }: Event): void => {
      const id = rowOf(target)?.dataset['item'];
      rows.hold(type === 'focusin' ? 'focus' : 'press', id);
      if (type === 'focusin') wantedRef.current = undefined;
    };
    tree?.addEventListener('focusin', onUse);
    tree?.addEventListener('pointerdown', onUse);
    return () => {
      tree?.removeEventListener('focusin', onUse);
      tree?.removeEventListener('pointerdown', onUse);
    };
  }, [rows]);

  useEffect(() => (treeRef.current === null ? undefined : watchTabKey(treeRef.current)), []);

  const goTo = (id: string | undefined): void => {
    if (id === undefined) return;
    const row = rowFor(id);
    if (row === undefined) wantedRef.current = id;
    else row.focus();
    setLast({ id, selected });
  };
  const rowAt = (id: string): Shown<T> | undefined => list[placeOf(id) ?? -1];
  const rowMenu = useRowMenu(props, {
    at,
    itemOf: (id) => rowAt(id)?.item,
    rowOf: rowFor,
    goTo,
  });
  const toggle = (id: string): void =>
    onExpand?.(open.has(id) ? expanded.filter((one) => one !== id) : [...expanded, id], id);

  const press = (e: ListKeyEvent & Partial<MouseEventInit>, from: string): void => {
    const own = [...(rowFor(from)?.querySelectorAll('a, button') ?? [])].find(
      (one) => !isInActions(one),
    );
    if (own === undefined) {
      const { failed, item } = rowAt(from) ?? {};
      if (item === undefined || failed === true) return;
      // As a press does. Where a choice closes the tree, only the arrow keys open
      if (item.section !== true) onSelect?.(from);
      if (item.children !== undefined && props.opensByArrow !== true) toggle(from);
    } else {
      const { ctrlKey, metaKey, shiftKey } = e;
      const more = { ctrlKey, metaKey, shiftKey };
      own.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...more }));
    }
  };
  const onKeyDown = (e: ListKeyEvent & { currentTarget: unknown; target: unknown }): void => {
    if (isInActions(e.target)) return;
    const row = rowOf(e.target);
    // Where the last key went, also when that row is not there yet
    const from = wantedRef.current ?? row?.dataset['item'] ?? at;
    if (from === undefined) return;
    if (e.key === 'Enter' || e.key === ' ') {
      // On a button in the row it is for that button
      if (e.altKey || (row !== null && row !== e.target)) return;
      press(e, from);
      takeKey(e);
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const isRtl =
      e.currentTarget instanceof Element && getComputedStyle(e.currentTarget).direction === 'rtl';
    const turned = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[e.key];
    const key = isRtl ? (turned ?? e.key) : e.key;
    const move = treeMove(key, from, list, open, onExpand !== undefined);
    if (move !== undefined) {
      goTo(move.goTo);
      const changed = move.open ?? move.close;
      if (changed !== undefined) toggle(changed);
    } else if (letters && e.key.length === 1)
      goTo(startingWith(list, from, typedRef.current.add(e.key)));
    else return;
    takeKey(e);
  };
  const onClick = (e: { target: unknown }): void => {
    const row = rowOf(e.target);
    const id = row?.dataset['item'];
    if (row === null || id === undefined) return;
    if (isInActions(e.target)) {
      rowMenu.press(e.target, id);
      return;
    }
    const own = e.target instanceof Element ? e.target.closest('a, button') : null;
    const from = rowAt(id);
    if (from?.failed === true) {
      // The row goes away with the next try: the focus waits on the item it is in
      if (own !== null) goTo(from.parent);
      return;
    }
    setLast({ id, selected });
    if (own !== null && row.contains(own)) return;
    const isArrow = e.target instanceof Element && e.target.closest('[data-arrow]') !== null;
    const isHeading = from?.item.section === true;
    if (!isHeading && (!isArrow || props.opensByArrow !== true)) onSelect?.(id);
    if (from?.item.children !== undefined) toggle(id);
  };

  const menuName = menu === undefined && panel === undefined ? undefined : actionsFor;
  const menuRole = panel === undefined ? 'menu' : 'dialog';
  const by = useMemo(
    () => [children, lines, menuName, menuRole],
    [children, lines, menuName, menuRole],
  );
  const { parts, next } = rows.draw(shown, {
    seen,
    all: isAll,
    wholeUpTo,
    selected,
    at,
    by,
    group: groupView,
    section: (item, inside) => sectionView(item, treeId, inside.map(partView)),
    row: (from, state) =>
      from.failed === true
        ? failedView(from, state.current, lines)
        : rowView(from, state, {
            children,
            nameId,
            lines,
            menuName,
            menuRole,
            treeId: props.opensByArrow === true ? undefined : treeId,
          }),
    line: (from) =>
      lines?.isLoading(from.item) === true && from.item.children !== undefined
        ? loadingView(from, lines)
        : undefined,
  });
  useEffect(() => () => gapWatch.stop(), [gapWatch]);
  useEffect(() => {
    const tree = treeRef.current;
    if (next !== 'sight') gapWatch.stop();
    else if (tree !== null)
      gapWatch.update(tree, {
        onSeen: (range) =>
          setSeen(([before]) => [{ list, range }, ...(before === undefined ? [] : [before])]),
        onAll: () => setIsAll(true),
      });
    if (next !== 'round') return undefined;
    // After the frame that shows the first ones, and with room for what the user does meanwhile
    const timer = setTimeout(() => setRound((round) => round + 1));
    return () => clearTimeout(timer);
  });

  // Next to an item, not in it, is what it holds: its name is then its own words only
  return (
    <>
      <ul
        ref={treeRef}
        className={cx(s['tree'], className)}
        role="tree"
        aria-label={label}
        aria-busy={next === 'round' ? 'true' : props['aria-busy']}
        onKeyDown={onKeyDown}
        onClick={onClick}
      >
        {parts.map(partView)}
      </ul>
      {rowMenu.view}
    </>
  );
}
