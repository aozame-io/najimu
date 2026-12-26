/** How much Preact draws again: unlike the time it takes, that is the same on every machine. */
import { options, type VNode } from 'preact';

import { flush } from './dom';

type Diffed = (vnode: VNode) => void;

/** Counts the elements and components that are compared with the page while `change` is drawn. */
export async function countDrawn(change: () => unknown): Promise<number> {
  const before: Diffed | undefined = Reflect.get(options, 'diffed');
  let count = 0;
  options.diffed = (vnode) => {
    count += 1;
    before?.(vnode);
  };
  try {
    await change();
    await flush(60);
  } finally {
    if (before === undefined) delete options.diffed;
    else Object.assign(options, { diffed: before });
  }
  return count;
}
