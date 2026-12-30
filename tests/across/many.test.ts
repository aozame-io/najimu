/**
 * Hundreds and thousands of a part on one page, for each framework, in a real Chrome: the first draw, a
 * change to one of them, opening and closing, scrolling, and dragging. How long it may take is said in
 * plain rows: the time in which this machine builds that many without any framework, at that moment.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { openPages, type Pages } from '../../packages/ui/tests/openPages';
import { FRAMEWORKS } from '../../scripts/library/compile';
import { warmChrome } from '../support/chrome';
import { PACK_TIME } from '../support/packed';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('manyPage');
}, PACK_TIME);
afterAll(() => pages.close());

/** Runs in the page: what the tests measure with. */
function tools(): void {
  const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  const layout = (): number => document.body.offsetHeight;
  const timed = (run: () => unknown): number => {
    const from = performance.now();
    run();
    layout();
    return performance.now() - from;
  };
  /** The time of 1,000 plain rows, the shortest of a few. */
  const plain = (): number => {
    const box = document.createElement('div');
    document.body.append(box);
    const times = Array.from({ length: 5 }, () => {
      box.replaceChildren();
      layout();
      return timed(() => {
        const list = document.createElement('ul');
        list.append(
          ...Array.from({ length: 1000 }, (_, i) => {
            const row = document.createElement('li');
            const text = document.createElement('span');
            text.textContent = `Row ${String(i)}`;
            row.append(text);
            return row;
          }),
        );
        box.append(list);
      });
    });
    box.remove();
    return Math.min(...times);
  };
  /** The time from `act` until `watched` changes, with the layout. */
  const until = async (watched: string, act: () => void): Promise<number> => {
    const from = performance.now();
    await new Promise<void>((resolve) => {
      const seen = new MutationObserver(() => {
        seen.disconnect();
        resolve();
      });
      const what = { attributes: true, childList: true, characterData: true, subtree: true };
      seen.observe(document.querySelector(watched) ?? document, what);
      act();
    });
    layout();
    return performance.now() - from;
  };
  const press = (selector: string, watched = 'output'): Promise<number> => {
    const button = document.querySelector<HTMLElement>(selector);
    if (button === null) throw new Error(`no ${selector}`);
    return until(watched, () => button.click());
  };
  const show = async (part: string): Promise<number> => {
    const time = await press(`#show-${part}`);
    // The effects of the first draw
    await wait(100);
    return time;
  };
  /** The shortest of a few, one after the other. */
  const best = async (run: () => number | Promise<number>, count = 5): Promise<number> => {
    const time = await run();
    await wait(20);
    return count === 1 ? time : Math.min(time, await best(run, count - 1));
  };
  /** Lifts the fifth item, takes it down in some steps, and lets it go: the time of each. */
  const drag = async (): Promise<{ lift: number; move: number; drop: number }> => {
    const handle = document.querySelectorAll('#many li button')[4];
    const { left = 0, top = 0 } = handle?.getBoundingClientRect() ?? {};
    const fire = (type: string, y: number) => (): void => {
      const at = { clientX: left + 5, clientY: top + 5 + y, pointerId: 1, isPrimary: true };
      const how = { bubbles: true, cancelable: true, buttons: 1, pointerType: 'mouse' };
      handle?.dispatchEvent(new PointerEvent(type, { ...at, ...how }));
    };
    fire('pointerdown', 0)();
    const lift = timed(fire('pointermove', 12));
    let y = 12;
    const move = await best(() => {
      y += 20;
      return timed(fire('pointermove', y));
    });
    const drop = timed(fire('pointerup', y));
    await wait(500);
    return { lift, move, drop };
  };
  Object.assign(globalThis, { many: { plain, press, until, show, best, drag, timed, wait } });
}

/** Runs `script`, which gives milliseconds, and says them in thousands of plain rows. */
const inRows = async <T extends number | Record<string, number>>(script: string): Promise<T> => {
  const said = await pages.view.evaluate<string>(`(async () => {
    const { plain, press, until, show, best, drag, timed, wait } = many;
    const before = plain();
    const time = await (async () => { ${script} })();
    // The slower one: the machine may have had more to do in the meantime
    const unit = Math.max(before, plain());
    return JSON.stringify(typeof time === 'number'
      ? time / unit
      : Object.fromEntries(Object.entries(time).map(([name, ms]) => [name, ms / unit])));
  })()`);
  return JSON.parse(said) as T;
};
const count = (selector: string): Promise<number> =>
  pages.view.evaluate<number>(`document.querySelectorAll('#many ${selector}').length`);

/** The same, once there are so many, or after ten seconds. */
const countOnce = async (selector: string, there: number, tries = 100): Promise<number> => {
  const now = await count(selector);
  if (now >= there || tries === 0) return now;
  await Bun.sleep(100);
  return countOnce(selector, there, tries - 1);
};

/** A part, how many of what are on the page then, and the longest that a change to one may take. */
const PARTS: [part: string, selector: string, there: number, change: number][] = [
  ['table', 'tbody tr', 2000, 4],
  ['tables', 'tbody tr', 2000, 5],
  ['grid', 'tbody td, #many tbody th', 4000, 3],
  ['files', '[data-file]', 1000, 5],
  ['accordion', 'details', 1000, 9],
  ['tablesInAccordion', 'tbody tr', 2000, 5],
  ['list', 'li', 2000, 3],
  ['menus', 'li details', 1000, 10],
  ['listBox', '[role="option"]', 2000, 3],
  ['tree', '[role="treeitem"]', 2000, 3],
  ['datePickers', '[popover]', 200, 14],
  ['sortable', 'li', 1000, 10],
  ['board', 'li', 1000, 10],
  ['logView', 'li', 2000, 3],
  ['traceView', '[role="treeitem"]', 1000, 3],
  ['uploads', 'li', 1000, 3],
  ['tracks', 'li', 1000, 3],
  ['swipe', 'li', 1000, 15],
];

describe.each(FRAMEWORKS)('%s', (framework) => {
  beforeAll(async () => {
    await pages.load(framework);
    await pages.view.evaluate(`(${tools.toString()})()`);
  }, 30_000);

  test.each(PARTS)(
    '%s: the first draw, and a change to one',
    async (part, selector, there, change) => {
      expect(await inRows(`return show('${part}');`)).toBeLessThan(50);
      // A tree draws the rows in sight first, and the others right after
      expect(await countOnce(selector, there)).toBe(there);
      expect(await inRows(`return best(() => press('#change'));`)).toBeLessThan(change);
      expect(
        await pages.view.evaluate<string>(`document.querySelector('output').textContent`),
      ).toBe(`${part} 5`);
    },
    30_000,
  );

  test.each([
    ['listBox', '[role="listbox"]', '[data-active]'],
    ['traceView', '[role="tree"]', '[role="treeitem"][tabindex="0"]'],
  ])(
    'an arrow in %s goes on by one',
    async (part, list, here) => {
      await inRows(`return show('${part}');`);
      const arrow = `document.querySelector('#many ${list}').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))`;
      await pages.view.evaluate(`${arrow}, many.wait(100)`);
      expect(await inRows(`return best(() => until('#many', () => ${arrow}));`)).toBeLessThan(3);
      expect(await count(here)).toBe(1);
    },
    30_000,
  );

  test('the long list scrolls in its frame', async () => {
    await inRows(`return show('listBox');`);
    const [list, frame] = await pages.view.evaluate<[number, number]>(`(() => {
      const list = document.querySelector('#many [role="listbox"]');
      return [list, list.parentElement].map((one) => one.offsetHeight);
    })()`);
    expect(list).toBeGreaterThan(200);
    // Its border is around the list
    expect(frame - list).toBe(2);
    expect(frame).toBeLessThan(300);
  }, 30_000);

  test('a row that comes into an `AppLayout` does not have the 2,000 others styled again', async () => {
    await inRows(`return show('layout');`);
    const time = await inRows<number>(`
      const main = document.querySelector('#many main');
      return best(() => {
        const row = document.createElement('p');
        row.textContent = 'New';
        return timed(() => main.prepend(row));
      }, 9);`);
    expect(time).toBeLessThan(0.5);
  }, 30_000);

  test('sorting a table of 2,000 rows', async () => {
    await inRows(`return show('table');`);
    const sort = `return best(() => press('#many th:nth-child(3) button', '#many thead'), 3);`;
    expect(await inRows(sort)).toBeLessThan(40);
  }, 30_000);

  test('a table of 10,000 rows costs little more than the rows in sight', async () => {
    // Less than the plain rows alone would: they are ten thousand rows of 1/1,000 each
    expect(await inRows(`return show('longTable');`)).toBeLessThan(8);
    expect(await count('tbody tr')).toBeLessThan(120);
    expect(await inRows(`return best(() => press('#change'));`)).toBeLessThan(3);
    const sort = `return best(() => press('#many th:nth-child(3) button', '#many thead'), 3);`;
    expect(await inRows(sort)).toBeLessThan(8);
    const frames = await inRows<number>(`
      const from = performance.now();
      for (let i = 1; i <= 20; i += 1) {
        scrollTo(0, i * 700);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return (performance.now() - from) / 20;`);
    expect(frames).toBeLessThan(10);
  }, 30_000);

  test('opening one of an accordion of 1,000, and one that has a table in it', async () => {
    const open = `
      let at = 0;
      return best(() => {
        at += 1;
        return timed(() => document.querySelectorAll('#many summary')[at].click());
      });`;
    await inRows(`return show('accordion');`);
    expect(await inRows(open)).toBeLessThan(3);
    expect(await count('details[open]')).toBe(5);
    await inRows(`return show('tablesInAccordion');`);
    expect(await inRows(open)).toBeLessThan(3);
  }, 30_000);

  test('scrolling along a table of 2,000 rows', async () => {
    await inRows(`return show('table');`);
    const frames = await inRows<number>(`
      const from = performance.now();
      for (let i = 1; i <= 20; i += 1) {
        scrollTo(0, i * 700);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return (performance.now() - from) / 20;`);
    expect(frames).toBeLessThan(10);
    expect(await pages.view.evaluate<number>('scrollY')).toBe(14_000);
  }, 30_000);

  test.each(['sortable', 'board'])(
    'dragging in %s with 1,000 items',
    async (part) => {
      await inRows(`return show('${part}');`);
      const { lift, move, drop } = await inRows<Record<string, number>>('return drag();');
      expect(lift).toBeLessThan(10);
      expect(move).toBeLessThan(3);
      expect(drop).toBeLessThan(10);
    },
    30_000,
  );
});
