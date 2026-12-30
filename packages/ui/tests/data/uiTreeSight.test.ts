/** A tree with more than 2,000 rows: what is on the page, and what the keys and a choice reach. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { setupDom, waitFor } from '../../../../tests/support/dom';
import { all, clear, draw, one } from '../../../../tests/support/stage';
import type { TreeItem } from '../../src/jsx/index';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

afterEach(clear);

const key = (el: Element, name: string): boolean =>
  !el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
const rows = (): HTMLElement[] => all('[role="treeitem"]');
const row = (id: string): HTMLElement => one(`[data-item="${id}"]`);
/** Puts the focus on a row. The tree listens for it a moment after it was drawn. */
const goInto = (id: string): Promise<void> =>
  waitFor(() => {
    row(id).blur();
    row(id).focus();
    return row(id).tabIndex === 0;
  });

describe('more than two thousand rows', () => {
  const COUNT = 5000;
  const props = {
    children: undefined,
    label: 'Many',
    items: Array.from({ length: COUNT }, (_, i) => ({ id: `i${String(i)}`, title: `item ${i}` })),
    expanded: [],
  };
  type Watch = { tell: IntersectionObserverCallback; gaps: HTMLElement[]; isOn: boolean };
  let watches: Watch[] = [];
  const real = globalThis.IntersectionObserver;
  beforeEach(() => {
    watches = [];
    class Observer {
      watch: Watch;
      constructor(tell: IntersectionObserverCallback) {
        this.watch = { tell, gaps: [], isOn: true };
        watches.push(this.watch);
      }
      observe(gap: HTMLElement) {
        this.watch.gaps.push(gap);
      }
      disconnect() {
        this.watch.isOn = false;
      }
    }
    Object.assign(globalThis, { IntersectionObserver: Observer });
  });
  afterEach(() => Object.assign(globalThis, { IntersectionObserver: real }));
  /** The browser says that these rows of a gap are in sight. Each row is 10px high. */
  const tell = (from: number, to: number): void => {
    const watch = watches.findLast(({ isOn }) => isOn);
    const entries = (watch?.gaps ?? []).map((target) => {
      const [first = 0, count = 0] = target.dataset['gap']?.split(' ').map(Number) ?? [];
      const [top, bottom] = [Math.max(first, from) * 10, Math.min(first + count, to) * 10];
      return {
        target,
        isIntersecting: top < bottom,
        boundingClientRect: { top: first * 10, height: count * 10 },
        intersectionRect: { top, bottom },
      };
    });
    watch?.tell(entries as unknown as IntersectionObserverEntry[], {} as IntersectionObserver);
  };
  /** The same, and waits: what is drawn then is watched anew. */
  const see = async (from: number, to: number): Promise<void> => {
    const before = watches.length;
    tell(from, to);
    await waitFor(() => watches.length > before);
  };
  const has = (id: string): boolean => all(`[data-item="${id}"]`).length === 1;

  test('only those near what is in sight are there, and those far from it go', async () => {
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    expect(rows().length).toBeLessThan(200);
    // It is not on its way: nothing comes before someone scrolls
    expect(one('[role="tree"]').hasAttribute('aria-busy')).toBe(false);
    await see(3000, 3020);
    expect(has('i3000')).toBe(true);
    expect(has('i3019')).toBe(true);
    expect(row('i3000').getAttribute('aria-posinset')).toBe('3001');
    expect(row('i3000').getAttribute('aria-setsize')).toBe(String(COUNT));
    await see(4500, 4520);
    expect(has('i4500')).toBe(true);
    // What was there the last time stays for one more
    await see(1500, 1520);
    expect(has('i4500')).toBe(true);
    expect(has('i3000')).toBe(false);
    // What the Tab key comes to stays
    expect(has('i0')).toBe(true);
  });

  test('the row with the focus stays, and one that is chosen from outside comes', async () => {
    draw(ui.Tree<TreeItem>, { ...props, selected: 'i5' });
    await waitFor(() => watches.length > 0);
    await goInto('i5');
    draw(ui.Tree<TreeItem>, { ...props, selected: 'i4000' });
    await waitFor(() => has('i4000'));
    await see(2000, 2020);
    expect(has('i2000')).toBe(true);
    expect(document.activeElement).toBe(row('i5'));
    expect(has('i4000')).toBe(true);
  });

  test('the keys reach rows that are not there, one after the other without a wait', async () => {
    draw(ui.Tree<TreeItem>, props);
    await goInto('i0');
    key(row('i0'), 'End');
    key(document.activeElement ?? row('i0'), 'ArrowUp');
    await waitFor(() => document.activeElement?.textContent === `item ${COUNT - 2}`);
  });

  test('an app that makes its items and its rows anew each time draws few of them, also after many were seen', async () => {
    let drawn = 0;
    const drawApp = (selected: string): void =>
      draw(ui.Tree<TreeItem>, {
        ...props,
        items: props.items.map((item) => ({ ...item })),
        selected,
        children: ({ item }: { item: TreeItem }) => {
          drawn += 1;
          return item.title;
        },
      });
    drawApp('i1');
    await waitFor(() => watches.length > 0);
    // oxlint-disable-next-line no-restricted-syntax -- one after the other, as someone scrolls
    for (let from = 100; from < COUNT / 2; from += 300) {
      drawApp('i1');
      // oxlint-disable-next-line no-await-in-loop -- the same
      await see(from, from + 20);
      // The app drew at the same moment: what came in sight is there all the same
      expect(has(`i${String(from)}`)).toBe(true);
    }
    // 197 rows of 10px fit in the window and the room around it: that on both sides of the last two
    expect(rows().length).toBeLessThan(900);
    drawn = 0;
    drawApp('i2');
    await waitFor(() => row('i2').getAttribute('aria-selected') === 'true');
    expect(drawn).toBe(rows().length);
  }, 30_000);

  test('what is in sight stays where a row comes in above it', async () => {
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    await see(3000, 3020);
    const items = [{ id: 'new', title: 'new' }, ...props.items];
    draw(ui.Tree<TreeItem>, { ...props, items });
    await waitFor(() => has('new'));
    expect(has('i3000')).toBe(true);
    expect(has('i3019')).toBe(true);
  });

  test('`wholeUpTo` says from how many rows on they are left out', async () => {
    const items = props.items.slice(0, 500);
    draw(ui.Tree<TreeItem>, { ...props, items, wholeUpTo: 499 });
    await waitFor(() => watches.length > 0);
    expect(rows().length).toBeLessThan(200);
    draw(ui.Tree<TreeItem>, { ...props, items, wholeUpTo: 500 });
    await waitFor(() => rows().length === 500);
    draw(ui.Tree<TreeItem>, { ...props, items: props.items, wholeUpTo: Infinity });
    await waitFor(() => rows().length === COUNT, 20_000);
  }, 30_000);

  test('in a drag area all of them come: a place there is counted among the elements', async () => {
    const Area = () =>
      jsx(ui.DragArea, {
        children: jsx('div', { ...ui.dragList('l', 'List'), children: jsx(ui.Tree, props) }),
      });
    draw(Area, {});
    await waitFor(() => watches.length > 0);
    // Then nothing is left out, and so nothing is watched anew
    tell(0, 0);
    await waitFor(() => rows().length === COUNT, 20_000);
  }, 30_000);
});
