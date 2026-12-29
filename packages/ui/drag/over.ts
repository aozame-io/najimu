/** Tells an app what is over a place before it is let go there. */
import { PLACE } from './names';
import { attribute, listOf } from './page';
import type { DragOptions, Target } from './types';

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
