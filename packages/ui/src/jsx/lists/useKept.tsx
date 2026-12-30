/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLayoutEffect, useRef, type ReactNode } from '#jsx';

import { KeptRow } from './keptRow';

type Kept<View> = { from: readonly unknown[]; view: View };

type Keep<View> = (id: string, from: readonly unknown[], draw: () => View) => View;

/** Gives the function for each time the list is drawn. */
export function createKept<View>(): () => Keep<View> {
  let latest: ReadonlyMap<string, Kept<View>> = new Map();
  return () => {
    const before = latest;
    // Those of this time only, so that rows that are gone are forgotten
    const now = new Map<string, Kept<View>>();
    latest = now;
    return (id, from, draw) => {
      const last = before.get(id);
      const isSame =
        last !== undefined &&
        last.from.length === from.length &&
        from.every((value, at) => Object.is(value, last.from[at]));
      const kept = isSame ? last : { from, view: draw() };
      now.set(id, kept);
      return kept.view;
    };
  };
}

/**
 * Keeps the rows of a long list that look as before: the framework leaves alone what is the same object
 * as the last time. `from` is everything that shows in the row, and not the item it is from, as an app
 * may change that in place. What a press does must come from `useNow`: a kept row has old functions.
 */
export function useKept(): Keep<ReactNode> {
  const keep = useRef(createKept<ReactNode>()).current();
  return (id, from, draw) => keep(id, from, () => <KeptRow key={id}>{draw()}</KeptRow>);
}

/** What was given the last time it was drawn, for functions that stay longer than that. */
export function useNow<T>(value: T): { readonly current: T } {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
