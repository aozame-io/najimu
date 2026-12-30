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

/**
 * Waits until nothing is drawn any more. What a part does after its first draw, such as reading the clock, comes later
 * on a busy machine than any fixed wait, and would be counted with the change.
 */
export async function drawnOut(tries = 20): Promise<void> {
  const drawn = await countDrawn(() => undefined);
  if (drawn === 0) return;
  if (tries <= 1) throw new Error(`Still drawing: ${drawn} in the last wait`);
  await drawnOut(tries - 1);
}
