/** Tells an app what is over a place before it is let go there. */
import { attribute } from './page';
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
