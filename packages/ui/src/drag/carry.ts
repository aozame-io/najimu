/** One drag, from the press until what was dragged is in its place. */
import { restingBox, type Box, type Gap, type Point } from './boxes';
import { whenDrawn } from './changes';
import { edgeScroll } from './edges';
import { dress, hold, skipClick } from './elements';
import { follow, type Press } from './follow';
import type { FollowNative } from './native';
import { disguise, lastPlace, marks, overTeller, pointIn } from './over';
import {
  attribute,
  isInItem,
  isInMiddle,
  isInTable,
  isList,
  isPlace,
  itemsOf,
  itemsWith,
  itemWith,
  listOf,
  nearestOf,
  scopeOf,
  titleOf,
} from './page';
import { isByApp, makeRoom, markLine, MOST, showPreview, type Preview, type Room } from './show';
import { gapIn } from './spot';
import type { DragPicture, Shared, Target } from './types';

/** How long an app has to draw what was dropped, before it goes back, in ms. */
const DRAWN_WITHIN = 120;

/** What the pointer is over. `refused`: something is there, and does not take it. */
type Found = {
  target: Target | undefined;
  gap?: Gap;
  /** The items that stay in the list, where it makes room. */
  shown?: HTMLElement[];
  refused: boolean;
};

export function carry(
  shared: Shared,
  item: HTMLElement,
  press: Press,
  isLifted: boolean,
  ended: () => void,
  /** Follows a drag of the browser, which shows the item itself. Left out, the pointer. */
  followed?: (on: FollowNative) => () => void,
): () => void {
  const { root, options, listsFor, allows, duration } = shared;
  const isLine = options().look === 'line';
  const own = listOf(item);
  const isTable = own !== null && isInTable(own);
  const ids = shared.idsWith(item);
  let taken = new Set<HTMLElement>();
  const undo: (() => void)[] = [];
  let preview: Preview | undefined;
  let room: Room | undefined;
  let found: Found = { target: undefined, refused: false };
  let point: Point = press;
  const look = disguise(shared, ids, () => preview);
  let isUp = false;
  let isPlaced = false;
  const { mark, unmark } = marks();

  /** The items of each list the drag has been over: to read ten thousand on each move takes too long. */
  const known = new Map<HTMLElement, HTMLElement[]>();
  const itemsNow = (list: HTMLElement): HTMLElement[] => {
    const items = known.get(list) ?? itemsOf(list);
    known.set(list, items);
    return items;
  };
  const changes = new MutationObserver((records) => {
    if (!isByApp(records)) return;
    known.clear();
    // The app may have drawn by now what it is there
    if (found.target !== undefined && 'place' in found.target) look.on();
  });

  /** What goes along leaves its place. */
  const hide = (): void => {
    // Something from a palette stays where it is: a new one goes from there
    const isFromPalette = own === null && item.parentElement?.closest('[data-drop-place]') === null;
    const active = scopeOf(root).activeElement;
    const lists = new Map([...taken].map((el) => [el, listOf(el)]));
    // Read before anything changes: else the browser would lay the page out again for each
    const tables = new Set(
      [...new Set(lists.values())].filter((list) => list !== null && isInTable(list)),
    );
    lists.forEach((list, el) => {
      el.dataset['dragging'] = '';
      undo.push(() => {
        delete el.dataset['dragging'];
      });
      // A row of a table only fades: out of the table, its cells would lose their widths
      if (isLine || isFromPalette || tables.has(list)) return;
      // Out of the way, but there: it still has the finger, or the focus, and glides from there. Of
      // so many that none glides, the others go: thousands above each other take the browser long
      const isNeeded = lists.size <= MOST || el === item || list === null || el.contains(active);
      const unseen = list === null ? { opacity: '0' } : { opacity: '0', position: 'absolute' };
      undo.push(dress(el, isNeeded ? unseen : { display: 'none' }));
    });
  };
  const lift = (): void => {
    isUp = true;
    changes.observe(root, { childList: true, subtree: true });
    document.getSelection()?.removeAllRanges();
    taken = new Set(itemsWith(root, ids));
    if (!isLine) {
      const chip = isTable ? titleOf(item) : undefined;
      if (followed === undefined)
        preview = showPreview(root, { item, at: press, count: ids.length, chip });
      if (own !== null && !isTable) room = makeRoom(root, item, duration);
    }
    if (room === undefined) hide();
    else room.open(hide);
    root.dataset['dragActive'] = '';
    undo.push(() => {
      delete root.dataset['dragActive'];
    });
  };

  const inList = (list: HTMLElement): Found => {
    const items = itemsNow(list);
    const isOut = room !== undefined;
    const shown = isOut ? items.filter((one) => !taken.has(one)) : items;
    const gap = gapIn(list, shown, point, isOut);
    // Over the room it has already: it goes there
    if (gap === undefined) return found;
    const index = isOut
      ? gap.index
      : shown.slice(0, gap.index).filter((one) => !taken.has(one)).length;
    return { target: { list, index }, gap, shown, refused: false };
  };
  const onPlace = (place: HTMLElement): Found => {
    look.on();
    const at = pointIn(place, preview?.corner() ?? point);
    return { target: { place, at }, refused: false };
  };
  const last = lastPlace(item, ids, options);
  const find = (hit: Element | null): Found => {
    const lists = listsFor(item, ids);
    const group = attribute(own ?? item, 'drag-group');
    let refusing: HTMLElement | undefined;
    // oxlint-disable-next-line no-restricted-syntax -- walks outward, and stops at the first place or list that takes it
    for (let el = hit; el !== null && root.contains(el); el = el.parentElement) {
      if (!(el instanceof HTMLElement)) continue;
      if (
        isPlace(el) &&
        options().onDrop !== undefined &&
        (!isInItem(el) || isInMiddle(el, point))
      ) {
        if (allows(ids, el)) return onPlace(last.over(el));
        // In a list, one that takes nothing is an item like any other
        // Around the list that it is from, it is beside that list: half a way out moves it in there
        if (!isInItem(el) && attribute(el, 'drop-place') !== attribute(own, 'drag-list'))
          refusing ??= el;
      }
      if (!isList(el) || attribute(el, 'drag-group') !== group) continue;
      if (lists.includes(el)) return refusing ? { target: undefined, refused: true } : inList(el);
      if (![...taken].some((one) => one.contains(el))) refusing ??= el;
    }
    const near = last.near(hit);
    if (near !== undefined) return onPlace(near);
    if (refusing !== undefined) {
      mark(refusing, 'dragRefused');
      return { target: undefined, refused: true };
    }
    // Beside all of them, the nearest one takes it: nobody drags along a line
    if (own === null) return { target: undefined, refused: false };
    const nearest = nearestOf(lists, point, itemsNow);
    return nearest === undefined ? { target: undefined, refused: false } : inList(nearest);
  };
  const tellOver = overTeller(options, ids);
  let isScrolled = false; // Since the marks were set
  const scrolled = (): void => {
    isScrolled = true;
  };
  const update = (): void => {
    isScrolled = false;
    preview?.to(point);
    const scope = scopeOf(root);
    // Not in every DOM, whatever the types say
    const hit = 'elementFromPoint' in scope ? scope.elementFromPoint(point.x, point.y) : null;
    unmark();
    found = find(hit);
    const { target, gap, shown = [], refused } = found;
    preview?.refuse(refused);
    if (target !== undefined && 'list' in target) {
      look.off();
      mark(target.list, 'dragOver');
      if (room !== undefined) room.put(target.list, shown, target.index);
      else if (gap !== undefined) mark(markLine(target.list, gap));
    } else {
      if (target === undefined) look.off();
      else mark(target.place, 'dragOver');
      room?.back();
    }
    tellOver(target);
    scroll.at(point, target === undefined ? hit : 'list' in target ? target.list : target.place);
  };
  const scroll = edgeScroll(update);

  /** Takes the drag off the page. The item stays unseen until its picture has landed on it. */
  const clear = (): void => {
    room?.remove();
    undo.splice(0).forEach((back) => {
      back();
    });
  };
  const land = (made: DragPicture | undefined): void => {
    const now = itemWith(root, ids[0] ?? '') ?? (item.isConnected ? item : undefined);
    const home = itemWith(root, attribute(item, 'drag-item')) ?? now;
    const lead = made === undefined ? home : made.element;
    const box: Box | undefined = lead && restingBox(lead);
    // Only a picture of it lands on it: the title of a row fades where it is
    const isPictured = lead !== undefined && preview !== undefined && !isTable;
    const show = isPictured && duration() > 0 ? dress(lead, { opacity: '0' }) : undefined;
    preview?.land(box, duration(), () => show?.());
  };
  const done = (isLast: boolean): boolean => {
    // A card of a palette does not go back to it: something came of it
    const made = isPlaced ? look.picture() : undefined;
    if (made !== undefined && made.element === undefined && !isLast) return false;
    clear();
    land(made);
    return true;
  };
  const finish = (isDropped: boolean): void => {
    scroll.stop();
    removeEventListener('dragstart', hold, true);
    removeEventListener('selectstart', hold, true);
    removeEventListener('scroll', scrolled, true);
    if (!isUp) {
      ended();
      return;
    }
    changes.disconnect();
    skipClick();
    unmark();
    delete root.dataset['dragActive'];
    const { target } = found;
    let isWaiting = false;
    if (!isDropped) look.off();
    preview?.refuse(false);
    if (!isDropped || target === undefined) room?.back();
    if (isDropped && target !== undefined) {
      // The room stays until the app has drawn the item there, else the list would jump
      const stop = whenDrawn(root, DRAWN_WITHIN, done);
      isPlaced = 'place' in target;
      isWaiting = shared.commit(item, ids, target);
      if (!isWaiting) stop();
    }
    tellOver(undefined);
    if (!isWaiting) done(true);
    ended();
  };
  addEventListener('dragstart', hold, true);
  addEventListener('selectstart', hold, true);
  addEventListener('scroll', scrolled, true);

  let isDropped = false;
  if (isLifted) {
    lift();
    update();
  }
  const on: FollowNative = {
    move: (at) => {
      point = at;
      if (!isUp) lift();
      update();
    },
    drop: (at) => {
      const isSame = isUp && !isScrolled && at.x === point.x && at.y === point.y;
      point = at;
      if (!isUp) lift();
      // It goes where the marks say: the others may have glided under a pointer that rests
      if (!isSame) update();
      isDropped = true;
    },
    stop: () => finish(isDropped),
    leave: () => {
      unmark();
      found = { target: undefined, refused: false };
      room?.back();
      tellOver(undefined);
      scroll.stop();
    },
    takes: () => found.target !== undefined,
  };
  return followed?.(on) ?? follow(press, on, isLifted);
}
