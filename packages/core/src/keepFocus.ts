/**
 * What takes the focus when the thing it was on goes away, such as a button to try again. The browser
 * drops it then: a screen reader is at the top of the page, and the next key goes nowhere.
 *
 *   list, [Try again]     → list, [Loading]     the new line, in the same place
 *   list, [Loading]       → list                 the list: its last stop for Tab, or the list itself
 *   [Loading]             → figure               what came in its place
 *   [tag], field          → field                nothing before it: what is after
 */
import { useMemo } from '#jsx';

const STOPS =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
/** So many levels up something is looked for. Further out is another part of the page. */
const LEVELS = 3;

type Place = { parent: Element; before: Element | null; after: Element | null };

const placesOf = (el: Element): Place[] => {
  const places: Place[] = [];
  // oxlint-disable-next-line no-restricted-syntax -- walks from parent to parent
  for (let at = el; places.length < LEVELS;) {
    const parent = at.parentElement;
    if (parent === null || parent === document.body) break;
    places.push({ parent, before: at.previousElementSibling, after: at.nextElementSibling });
    at = parent;
  }
  return places;
};

/** Something to see in it: words, a picture, another page. */
const isSeen = (el: Element): boolean =>
  el.getAttribute('aria-hidden') !== 'true' &&
  (el.matches('img, video, iframe') ||
    [...el.childNodes].some((node) =>
      node instanceof Element ? isSeen(node) : (node.textContent ?? '').trim() !== '',
    ));

/** Something to be at. Words that are only read out by themselves are not. */
const isPlace = (el: Element | null): el is HTMLElement =>
  el instanceof HTMLElement && !el.matches('span[role="status"]') && isSeen(el);

/** Not in a part that is put away, such as the actions behind a row. */
const isReachable = (el: Element): boolean =>
  // Not in every DOM, whatever the types say
  !('checkVisibility' in el) || el.checkVisibility({ visibilityProperty: true });

/** What Tab goes to in it, or it alone. */
const stopsIn = (el: Element): HTMLElement[] =>
  (el instanceof HTMLElement && el.matches(STOPS)
    ? [el]
    : [...el.querySelectorAll<HTMLElement>(STOPS)]
  ).filter(isReachable);

/** Puts the focus on it without moving the page. What takes none by itself takes it this once. */
function focusOn(el: HTMLElement): void {
  if (!el.matches(STOPS) && !el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
    el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
  }
  el.focus({ preventScroll: true });
}

function moveFrom(places: readonly Place[]): void {
  // Somebody else took it: a dialog that closed, or the app itself
  if (document.activeElement !== null && document.activeElement !== document.body) return;
  // What scrolls and is moved with the keys, such as a chat, is a better place than one far up in it
  const area = places.find(({ parent }) => parent.matches('[tabindex="0"]'))?.parent;
  // oxlint-disable-next-line no-restricted-syntax -- stops at the first place that takes the focus
  for (const [level, { parent, before, after }] of places.entries()) {
    if (!parent.isConnected) continue;
    if (level > 0 && area?.isConnected === true && isPlace(area)) {
      focusOn(area);
      return;
    }
    const next =
      before?.isConnected === true ? before.nextElementSibling : parent.firstElementChild;
    if (next !== after && isPlace(next)) {
      focusOn(next);
      return;
    }
    if (before?.isConnected === true && isPlace(before)) {
      // It was after all this, so on to the end of it
      const last = stopsIn(before).at(-1);
      focusOn(last ?? before);
      return;
    }
    const first = after?.isConnected === true ? stopsIn(after)[0] : undefined;
    if (first !== undefined) {
      focusOn(first);
      return;
    }
    if (isPlace(parent)) {
      focusOn(parent);
      return;
    }
  }
}

/** For the `ref` of what goes away. It is called with `null` while the element is still on the page. */
function createKeeper(): (el: Element | null) => void {
  let mine: Element | null = null;
  return (el) => {
    const gone = mine;
    mine = el;
    if (el !== null || gone === null || !gone.contains(document.activeElement)) return;
    const places = placesOf(gone);
    // Once what comes instead is there
    queueMicrotask(() => moveFrom(places));
  };
}

/** A `ref` that hands the focus on when the element goes away with it. */
export function useKeptFocus(): (el: Element | null) => void {
  return useMemo(() => createKeeper(), []);
}
