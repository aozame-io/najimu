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
  /**
   * The window shows 20 rows of 10px, and a quarter more on both sides counts as close: 5 rows and a
   * bit. happy-dom gives nothing a height.
   */
  let scrolled = 0;
  beforeEach(() => {
    scrolled = 0;
    Object.defineProperty(globalThis, 'innerHeight', { value: 200, configurable: true });
    const heights = function heights(this: HTMLElement): Partial<DOMRect> {
      if (this.dataset['box'] !== undefined) return { top: 0, height: 80, bottom: 80 };
      const gap = this.dataset['gap']?.split(' ').map(Number);
      const place = Number(this.dataset['item']?.slice(1));
      const [from = 0, count = 0] = gap ?? [Number.isNaN(place) ? 0 : place, 1];
      const top = from * 10 - scrolled;
      return { top, height: count * 10, bottom: top + count * 10 };
    };
    Object.assign(HTMLElement.prototype, { getBoundingClientRect: heights });
  });
  afterEach(() => Reflect.deleteProperty(HTMLElement.prototype, 'getBoundingClientRect'));
  const tell = (): void => {
    const entries = [{ isIntersecting: true }] as IntersectionObserverEntry[];
    watches.findLast(({ isOn }) => isOn)?.tell(entries, {} as IntersectionObserver);
  };
  /** Scrolls to a row, and the browser tells. What is drawn then is watched anew. */
  const see = async (from: number): Promise<void> => {
    const before = watches.length;
    scrolled = from * 10;
    tell();
    await waitFor(() => watches.length > before);
  };
  const has = (id: string): boolean => all(`[data-item="${id}"]`).length === 1;

  test('only those near what is in sight are there, and those far from it go', async () => {
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    expect(rows().length).toBeLessThan(200);
    // It is not on its way: nothing comes before someone scrolls
    expect(one('[role="tree"]').hasAttribute('aria-busy')).toBe(false);
    await see(3000);
    expect(has('i3000')).toBe(true);
    expect(has('i3019')).toBe(true);
    expect(row('i3000').getAttribute('aria-posinset')).toBe('3001');
    expect(row('i3000').getAttribute('aria-setsize')).toBe(String(COUNT));
    await see(4500);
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
    await see(2000);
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
      await see(from);
      // The app drew at the same moment: what came in sight is there all the same
      expect(has(`i${String(from)}`)).toBe(true);
    }
    // The 20 in sight, 6 and 6 that are close, 6 and 6 around them, and the chosen one
    expect(rows().length).toBeLessThan(50);
    drawn = 0;
    drawApp('i2');
    await waitFor(() => row('i2').getAttribute('aria-selected') === 'true');
    expect(drawn).toBe(rows().length);
  }, 30_000);

  test('scrolling a little keeps what was in sight, and nothing is drawn where no gap is close', async () => {
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    await see(3000);
    await see(3010);
    expect([has('i3000'), has('i3010'), has('i3029')]).toEqual([true, true, true]);
    const before = watches.length;
    // The browser told of a gap, and since then it went out of sight again
    scrolled = 30_050;
    tell();
    await Bun.sleep(50);
    expect(watches.length).toBe(before);
  });

  test('while the gaps are the same, one watch goes on, and what it tells is of the last list', async () => {
    const more = (prefix: string): TreeItem[] =>
      props.items.map(({ id }) => ({ id, title: `${prefix} ${id}` }));
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    await see(3000);
    await Bun.sleep(50);
    const before = watches.length;
    draw(ui.Tree<TreeItem>, { ...props, items: more('a') });
    draw(ui.Tree<TreeItem>, { ...props, items: more('b') });
    await waitFor(() => row('i3000').textContent === 'b i3000');
    await Bun.sleep(50);
    expect(watches.length).toBe(before);
    expect(watches.filter(({ isOn }) => isOn)).toHaveLength(1);
    await see(4000);
    expect(row('i4000').textContent).toBe('b i4000');
    clear();
    await waitFor(() => watches.every(({ isOn }) => !isOn));
  });

  test('a box that scrolls cuts off what is outside of it', async () => {
    const Box = () =>
      jsx('div', { style: { overflowY: 'auto' }, 'data-box': '', children: jsx(ui.Tree, props) });
    draw(Box, {});
    await waitFor(() => watches.length > 0);
    await see(3000);
    expect(has('i3007')).toBe(true);
    // 8 in sight, 3 and 3 that are close, 6 and 6 around them, and the first one
    expect(rows().length).toBeLessThan(30);
  });

  test('what is in sight stays where a row comes in above it', async () => {
    draw(ui.Tree<TreeItem>, props);
    await waitFor(() => watches.length > 0);
    await see(3000);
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
    tell();
    await waitFor(() => rows().length === COUNT, 20_000);
  }, 30_000);
});
