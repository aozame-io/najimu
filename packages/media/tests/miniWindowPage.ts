/** A page with a small window, for the tests of it. */
import { setupDom } from '../../../tests/support/dom';
import { draw, named } from '../../../tests/support/stage';
import type { MiniWindowState } from '../src/stage/miniWindow';

setupDom();
const ui = await import('../src/index');
const { jsx } = await import('../../../tests/support/preact');

/** Stands in for the browser telling how much of a slot is on the screen. */
type Told = (entries: readonly object[]) => void;
export const seen: { told: Told | undefined; stopped: number } = { told: undefined, stopped: 0 };
export function tell(ratio: number, tall = false): void {
  seen.told?.([
    {
      intersectionRatio: ratio,
      rootBounds: { height: 600 },
      intersectionRect: { height: tall ? 400 : 100, width: 300 },
    },
  ]);
}
export class FakeIntersectionObserver {
  constructor(told: Told) {
    seen.told = told;
  }
  observe(): void {}
  disconnect(): void {
    seen.stopped += 1;
  }
}

type Page = { slot?: boolean; onReturn?: () => void; onClose?: () => void };

export function setup(page: Page): { mini: () => MiniWindowState; start: () => void } {
  let mini: MiniWindowState | undefined;
  function Watch() {
    mini = ui.useMiniWindow();
    return page.slot === true
      ? jsx(ui.MiniWindowSlot, { name: 'talk', className: 'mine', children: 'Play' })
      : null;
  }
  draw(ui.MiniWindowHost, { children: jsx(Watch, {}) });
  const get = (): MiniWindowState => {
    if (mini === undefined) throw new Error('not drawn');
    return mini;
  };
  return {
    mini: get,
    start: () =>
      get().show({
        name: 'talk',
        title: 'Harbor talk',
        content: jsx('p', { children: 'Playing' }),
        ratio: '16 / 9',
        onReturn: page.onReturn,
        onClose: page.onClose,
      }),
  };
}
export const box = (): HTMLElement => named('Harbor talk');
export const press = (name: string): void => named(name).click();
