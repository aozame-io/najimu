/** Tells an app what is over a place before it is let go there. */
import type { Point } from './boxes';
import { PLACE } from './names';
import { attribute, listOf } from './page';
import type { Preview } from './show';
import type { DragOptions, DragPicture, Shared, Target } from './types';

/** Says each new target to `onOver`, and once when there is no place under the pointer any more. */
export function overTeller(
  options: () => DragOptions,
  ids: string[],
): (target: Target | undefined) => void {
  let last = '';
  return (target) => {
    const over = target !== undefined && 'place' in target ? target : undefined;
    const drop = over && {
      ids,
      from: undefined,
      onto: attribute(over.place, 'drop-place'),
      at: over.at,
    };
    // While the page scrolls below it, it is asked for each picture
    const now = drop === undefined ? '' : JSON.stringify(drop);
    if (now === last) return;
    last = now;
    options().onOver?.(drop);
  };
}

/** Remembers the place that an item was in or over last, for `staysNear`. */
export function lastPlace(item: HTMLElement, ids: string[], options: () => DragOptions) {
  let last = listOf(item) === null ? item.parentElement?.closest<HTMLElement>(PLACE) : null;
  return {
    over: (place: HTMLElement): HTMLElement => {
      last = place;
      return place;
    },
    /** That place, when what is let go over `under` goes to it. */
    near: (under: Element | null): HTMLElement | undefined =>
      last?.isConnected === true && options().staysNear?.(ids, under) === true ? last : undefined,
  };
}

/** Marks elements for the styles of an app, until `unmark`. */
export function marks() {
  let marked: HTMLElement[] = [];
  return {
    mark: (el: HTMLElement, name?: 'dragOver' | 'dragRefused'): void => {
      if (name !== undefined) el.dataset[name] = '';
      marked.push(el);
    },
    unmark: (): void => {
      marked.forEach((el) => {
        delete el.dataset['dragLine'];
        delete el.dataset['dragOver'];
        delete el.dataset['dragRefused'];
      });
      marked = [];
    },
  };
}

/** Where in a place a point of the window is. */
export function pointIn(place: HTMLElement, { x, y }: Point): Point {
  const box = place.getBoundingClientRect();
  return {
    x: Math.round(x - box.left - place.clientLeft + place.scrollLeft),
    y: Math.round(y - box.top - place.clientTop + place.scrollTop),
  };
}

/** Turns what is dragged into what it is over a place, and back. */
export function disguise(
  { options, duration }: Shared,
  ids: string[],
  preview: () => Preview | undefined,
) {
  const picture = (): DragPicture | undefined => options().picture?.(ids[0] ?? '');
  return {
    on: (): void => preview()?.become(picture(), duration()),
    off: (): void => preview()?.become(undefined, duration()),
    picture,
  };
}
