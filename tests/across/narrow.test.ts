/** What stays in shape beside a long text, and what takes the whole width, for each framework, in a real Chrome. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { openPages, type Pages } from '../../packages/ui/tests/openPages';
import { FRAMEWORKS } from '../../scripts/library/compile';
import { warmChrome } from '../support/chrome';
import { PACK_TIME } from '../support/packed';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages();
}, PACK_TIME);
afterAll(() => pages.close());

describe.each(FRAMEWORKS)('%s', (framework) => {
  const run = <T>(script: string): Promise<T> => pages.view.evaluate<T>(script);

  test('the box of a choice keeps its size beside a text of several lines', async () => {
    await pages.load(framework);
    const boxes = await run<{ size: number[]; lines: number }[]>(`
      [...document.querySelectorAll('#narrow-choices label')].map((label) => {
        const { width, height } = label.querySelector('input').getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(label.querySelector('span'));
        return { size: [width, height], lines: new Set([...text.getClientRects()].map(({ top }) => top)).size };
      })`);
    expect(boxes).toHaveLength(4);
    boxes.forEach(({ size, lines }) => {
      expect(lines).toBeGreaterThan(1);
      expect(size).toEqual([20, 20]);
    });
  });

  test.each(['list', 'sortable'])(
    '%s: the text wraps, and the button stays at the end',
    async (kind) => {
      await pages.load(framework);
      const rows = await run<{ gap: number; isBeside: boolean; textEnd: number; start: number }[]>(`
      [...document.querySelectorAll('#narrow-${kind} li')].map((row) => {
        const button = [...row.querySelectorAll('button')].at(-1);
        const text = document.createRange();
        text.selectNodeContents(button.parentElement.previousElementSibling);
        const [a, b, c] = [row, button, text].map((one) => one.getBoundingClientRect());
        return { gap: a.right - b.right, isBeside: b.top < c.bottom && b.bottom > c.top, textEnd: c.right, start: b.left };
      })`);
      expect(rows).toHaveLength(2);
      rows.forEach(({ isBeside, textEnd, start }) => {
        expect(isBeside).toBe(true);
        expect(textEnd).toBeLessThanOrEqual(start);
      });
      // At the same place in every row, inside the edge of the row
      expect(rows[0]?.gap).toBe(rows[1]?.gap ?? Number.NaN);
      expect(rows[0]?.gap).toBeLessThan(16);
    },
  );

  test('right in a card the rows begin where its title does, and the last one has no line', async () => {
    await pages.load(framework);
    const rowsIn = (selector: string) =>
      run<{ start: number; end: number; line: string }[][]>(`
      [...document.querySelectorAll('${selector}')].map((box) => {
        const around = box.getBoundingClientRect();
        return [...box.querySelectorAll('li, [class*="item"]:not(li)')].map((row) => {
          const [first, last] = [row.firstElementChild, row.lastElementChild].map((one) => one.getBoundingClientRect());
          return { start: first.left - around.left, end: around.right - last.right, line: getComputedStyle(row).borderBottomWidth };
        });
      })`);
    const inner = { start: 0, end: 0 };
    const lined = { ...inner, line: '1px' };
    const last = { ...inner, line: '0px' };
    expect(await rowsIn('#narrow-card [data-card] > :last-child')).toEqual([
      [lined, last],
      [lined, lined, last],
    ]);
    // Anywhere else they keep their room and their lines
    const [alone] = await rowsIn('#narrow-list > *');
    expect(alone?.map(({ line }) => line)).toEqual(['1px', '1px']);
    expect(alone?.every(({ start, end }) => start > 0 && end > 0)).toBe(true);
  });

  test('in a low window all of a popup is in reach, and a list leaves its field in sight', async () => {
    await pages.load(framework);
    await pages.view.resize(800, 420);
    const opened = (button: string) =>
      run<{ top: number; bottom: number; isApart: boolean; list: number }>(`
        new Promise((r) => setTimeout(r, 100)).then(() => {
          document.querySelector('#narrow-popups :popover-open')?.hidePopover();
          document.querySelector('#narrow-popups ${button}').click();
          return new Promise((r) => setTimeout(r, 400));
        }).then(() => {
          const popup = document.querySelector('#narrow-popups :popover-open');
          const { top, bottom } = popup.getBoundingClientRect();
          const field = popup.parentElement.querySelector('input, button').getBoundingClientRect();
          const isApart = bottom < field.top || top > field.bottom;
          const list = popup.querySelector('[role="listbox"]')?.getBoundingClientRect().bottom ?? 0;
          return { top, bottom, isApart, list };
        })`);
    const colors = await opened('button[commandfor]');
    expect(colors.top).toBeGreaterThanOrEqual(6);
    expect(colors.bottom).toBe(414);
    const list = await opened('[aria-label="Open many"]');
    expect(list.isApart).toBe(true);
    expect(list.top).toBeGreaterThanOrEqual(6);
    expect(list.bottom).toBeLessThanOrEqual(414);
    expect(list.list).toBeLessThanOrEqual(list.bottom); // it scrolls, and is not cut off
    await pages.view.resize(800, 600);
  });

  test('a popup opened before the script listens is filled and beside its button', async () => {
    // Room below each button for its popup
    await pages.view.resize(800, 800);
    await pages.load(framework, false);
    const opened = await run<{ parts: number; gap: number }[]>(`
      import('./page-${framework}.js').then(async ({ start }) => {
        const results = [];
        const openers = ['Fill', 'Day', 'Folder', 'Sign'].map((name) => '#narrow-early [data-early="' + name + '"] button[commandfor]');
        const root = document.getElementById('root');
        const panels = () => openers.map((opener) => document.querySelector(opener).commandForElement);
        // As soon as they are drawn: the effects come after. Manual ones stay open side by side
        const open = () => panels().forEach((panel) => {
          if (panel.matches(':popover-open')) return;
          panel.setAttribute('popover', 'manual');
          panel.showPopover();
        });
        open();
        const drawn = new MutationObserver(open);
        drawn.observe(root, { childList: true, subtree: true });
        start(root);
        await new Promise((r) => setTimeout(r, 30));
        drawn.disconnect();
        await new Promise((r) => setTimeout(r, 500));
        return panels().map((panel) => ({
          parts: panel.querySelectorAll('input, [data-day], [role="treeitem"]').length,
          gap: Math.round(panel.getBoundingClientRect().top - panel.previousElementSibling.getBoundingClientRect().bottom),
        }));
      })`);
    expect(opened).toHaveLength(4);
    opened.forEach(({ parts, gap }) => {
      expect(parts).toBeGreaterThan(0);
      expect(gap).toBe(6);
    });
    await pages.view.resize(800, 600);
  });

  test('a calendar is as wide as its days, or with `fill` as its place', async () => {
    await pages.load(framework);
    const widths = (id: string) =>
      run<number[][]>(`[...document.querySelectorAll('#${id} table')].map((table) => {
        const days = [...table.querySelectorAll('tbody tr:nth-child(2) td')].map((day) => Math.round(day.getBoundingClientRect().width));
        return [table.getBoundingClientRect().width, Math.min(...days), Math.max(...days)];
      })`);
    expect(await widths('narrow-calendars')).toEqual([
      [280, 40, 40],
      [280, 40, 40],
    ]);
    expect(await widths('narrow-filled')).toEqual([
      [350, 50, 50],
      [350, 50, 50],
    ]);
  });

  test('what is hidden for the eye in a slide stays in the row that scrolls', async () => {
    await pages.load(framework);
    const { place, row, reach } = await run<Record<'place' | 'row' | 'reach', number>>(`(() => {
      const place = document.querySelector('#narrow-slides');
      const row = place.querySelector('[role="group"]');
      return { place: place.clientWidth, row: row.scrollWidth, reach: place.scrollWidth };
    })()`);
    expect(row).toBeGreaterThan(place * 2);
    expect(reach).toBe(place);
  });

  test.each(['table', 'grid', 'splitter'])(
    '%s: what is hidden for the eye stays in what scrolls',
    async (kind) => {
      await pages.load(framework);
      const { isScrolled, room, reach } = await run<{
        isScrolled: boolean;
        room: number[];
        reach: number[];
      }>(`(() => {
        const place = document.querySelector('#narrow-in-${kind}');
        const isScrolled = [...place.querySelectorAll('*')].some((el) =>
          getComputedStyle(el).overflowX === 'auto' &&
          (el.scrollWidth > el.clientWidth + 100 || el.scrollHeight > el.clientHeight + 100));
        return { isScrolled, room: [place.clientWidth, place.clientHeight], reach: [place.scrollWidth, place.scrollHeight] };
      })()`);
      expect(isScrolled).toBe(true);
      expect(reach).toEqual(room);
    },
  );

  test('on a phone of 360px a table with a button, names and a value does not scroll', async () => {
    await pages.view.resize(360, 800);
    await pages.load(framework);
    const { room, reach, name, line } = await run<
      Record<'room' | 'reach' | 'name' | 'line', number>
    >(`(() => {
      const table = document.querySelector('#narrow-numbers [role="region"]');
      const name = table.querySelector('tbody th > div').getBoundingClientRect().width;
      const line = Number(getComputedStyle(table.querySelector('tbody th'), '::after').opacity);
      return { room: table.clientWidth, reach: table.scrollWidth, name, line };
    })()`);
    await pages.view.resize(800, 600);
    expect(reach).toBe(room);
    // Nothing is below the names
    expect(line).toBe(0);
    // 4.5 characters: a name can still be read
    expect(name).toBeGreaterThanOrEqual(72);
  });

  test.each(['oldest', 'newest'])(
    'periods one after the other take one narrow lane, and all can be seen: %s first',
    async (order) => {
      await pages.load(framework);
      const { wide, day } = await run<{ wide: number; day: number[][] }>(`(() => {
        const rows = [...document.querySelectorAll('#narrow-${order} ol > li')];
        rows[0].scrollIntoView();
        return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
          const row = rows.find((one) => one.querySelector('button'));
          const { top, bottom } = row.getBoundingClientRect();
          done({
            wide: row.firstElementChild.getBoundingClientRect().width,
            day: [...row.querySelectorAll('[class*="band"][style]')].map((band) => band.getBoundingClientRect())
              .map((band) => [band.top - top, bottom - band.bottom, band.height]),
          });
        })));
      })()`);
      expect(wide).toBeLessThan(20);
      expect(day).toHaveLength(3);
      day.forEach(([above, below, height]) => {
        expect(above).toBeGreaterThanOrEqual(0);
        // One that goes on reaches over the edge by 1px
        expect(below).toBeGreaterThanOrEqual(-1);
        expect(height).toBeGreaterThanOrEqual(4);
      });
      // None on top of another, from the top
      const inOrder = day.toSorted(([a = 0], [b = 0]) => a - b);
      inOrder.slice(1).forEach(([above = 0], i) => {
        const [before = 0, , height = 0] = inOrder[i] ?? [];
        expect(above).toBeGreaterThanOrEqual(before + height);
      });
      // 20 minutes do not look like half a day, however tall the row is
      expect(day[0]?.[2]).toBeLessThan(6);
    },
  );
});
