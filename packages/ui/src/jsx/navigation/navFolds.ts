/** Which parts of a `NavList` are open, and what the arrows do in it. */
import { useEffect, useLayoutEffect, useState } from '#jsx';

import type { KeyEvent } from '../../shared/keys';
import { recall, remember } from '../lib/remembered';
import { branchesOf, idOf, pathToCurrent, type NavEntry } from './navEntries';

type Folds = {
  entries: readonly NavEntry[];
  expanded: readonly string[] | undefined;
  defaultExpanded: readonly string[] | undefined;
  onExpand: ((expanded: string[]) => void) | undefined;
  /** The words of a search. All is open for it, and what is closed then counts only until it changes. */
  filter: string;
  isOn: boolean;
  /** The name under which the browser keeps what was opened and closed. */
  memory: string | undefined;
};

/** What was opened and closed, and not all that is open: what is new in the list is as the app wants it. */
const changesIn = (kept: unknown): [string, boolean][] =>
  typeof kept === 'object' && kept !== null
    ? Object.entries(kept).filter((one): one is [string, boolean] => typeof one[1] === 'boolean')
    : [];

export function useNavFolds({
  entries,
  expanded,
  onExpand,
  filter,
  isOn,
  memory,
  ...given
}: Folds) {
  const path = pathToCurrent(entries);
  const above = path.slice(0, -1);
  const [own, setOwn] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(above.map((id) => [id, true])),
  );
  const name = isOn && expanded === undefined ? memory : undefined;
  useLayoutEffect(() => {
    const kept = changesIn(recall(name, 'nav-list'));
    if (kept.length > 0) setOwn((now) => new Map([...kept, ...now]));
  }, [name]);
  const [found, setFound] = useState<{ filter: string; closed: readonly string[] }>({
    filter,
    closed: [],
  });
  const closed = found.filter === filter ? found.closed : [];
  const isKeptOpen = (entry: NavEntry): boolean => {
    const id = idOf(entry);
    if (expanded !== undefined) return expanded.includes(id);
    return own.get(id) ?? given.defaultExpanded?.includes(id) ?? entry.section === true;
  };
  const isOpen = (entry: NavEntry): boolean => {
    if (!isOn) return true;
    return filter === '' ? isKeptOpen(entry) : !closed.includes(idOf(entry));
  };
  const set = (ids: readonly string[], open: boolean): void => {
    const next = new Map([...own, ...ids.map((id) => [id, open] as const)]);
    setOwn(next);
    remember(name, 'nav-list', Object.fromEntries(next));
    // With what the app has open and is not here, such as pages that are still to come
    const kept = expanded ?? branchesOf(entries).filter(isKeptOpen).map(idOf);
    const others = kept.filter((id) => !ids.includes(id));
    onExpand?.(open ? [...others, ...ids] : others);
  };
  const toggle = (entry: NavEntry): void => {
    const id = idOf(entry);
    if (filter === '') set([id], !isKeptOpen(entry));
    else {
      setFound({
        filter,
        closed: closed.includes(id) ? closed.filter((one) => one !== id) : [...closed, id],
      });
    }
  };
  const current = path.at(-1);
  // The page that is shown can be seen. What the user closes after that stays closed
  useEffect(() => {
    if (!isOn) return;
    const shut = branchesOf(entries)
      .filter((entry) => above.includes(idOf(entry)) && !isKeptOpen(entry))
      .map(idOf);
    if (shut.length > 0) set(shut, true);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 別のページに移ったときだけ開く
  }, [current, isOn]);
  return { isOpen, toggle, current };
}

const ROW = '[data-nav]';

/** Moves the focus for a key on a row, or tells to open or close it. Tab goes through the rows too. */
export function moveInNav(
  e: KeyEvent & { currentTarget: unknown },
  /** Undefined for a row with nothing below it. */
  open: boolean | undefined,
  toggle: () => void,
): void {
  const row = e.currentTarget;
  if (e.altKey || e.ctrlKey || e.metaKey || !(row instanceof HTMLElement)) return;
  const nav = row.closest('nav');
  if (nav === null) return;
  const rows = [...nav.querySelectorAll<HTMLElement>(ROW)];
  const at = rows.indexOf(row);
  const isRtl = getComputedStyle(row).direction === 'rtl';
  const [inward, outward] = isRtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  const above = (): HTMLElement | null | undefined =>
    row.closest('ul')?.closest('li')?.querySelector<HTMLElement>(ROW);
  const moves: Record<string, () => void> = {
    ArrowDown: () => rows[at + 1]?.focus(),
    ArrowUp: () => rows[at - 1]?.focus(),
    Home: () => rows[0]?.focus(),
    End: () => rows.at(-1)?.focus(),
    [inward]: () => {
      if (open === false) toggle();
      else if (open === true) rows[at + 1]?.focus();
    },
    [outward]: () => {
      if (open === true) toggle();
      else above()?.focus();
    },
  };
  const move = moves[e.key];
  if (move === undefined) return;
  // Not also a scroll of the page
  e.preventDefault();
  move();
}
