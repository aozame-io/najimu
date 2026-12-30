/**
 * A `DataTable` with 10,000 rows in a real Chrome, for each framework: only the rows near what is in sight are
 * on the page, and nothing that a person does shows it.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { FRAMEWORKS } from '../../../scripts/library/compile';
import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openPages, type Pages } from './openPages';

warmChrome();

let pages: Pages;
beforeAll(async () => {
  pages = await openPages('longTable');
}, PACK_TIME);
afterAll(() => pages.close());

/** Runs in the page. */
function tools(): void {
  const all = (selector: string): HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>(selector),
  ];
  const wait = (ms = 200): Promise<void> =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  const click = async (selector: string): Promise<void> => {
    document.querySelector<HTMLElement>(selector)?.click();
    await wait();
  };
  const rows = (): number[] => all('tbody > [data-row]').map((row) => Number(row.dataset['row']));
  /** How much of the window is room without rows, in pixels. */
  const blank = (): number =>
    all('tbody > [data-gap]')
      .map((gap) => gap.getBoundingClientRect())
      .reduce(
        (sum, { top, bottom }) =>
          sum + Math.max(0, Math.min(innerHeight, bottom) - Math.max(0, top)),
        0,
      );
  /** The row in the middle of the window. */
  const middle = (): number =>
    Number(document.elementFromPoint(150, 300)?.closest<HTMLElement>('[data-row]')?.dataset['row']);
  const widths = (): number[] =>
    all('thead tr > *').map((cell) => Math.round(cell.getBoundingClientRect().width));
  const height = (): number => all('tbody')[0]?.offsetHeight ?? 0;
  Object.assign(globalThis, { long: { all, wait, click, rows, blank, middle, widths, height } });
}

/** Runs `script` in the page, which returns something. */
const run = async <T>(script: string): Promise<T> =>
  JSON.parse(
    await pages.view.evaluate<string>(`(async () => {
      const { all, wait, click, rows, blank, middle, widths, height } = long;
      ${script}
    })().then((said) => JSON.stringify(said))`),
  ) as T;

describe.each(FRAMEWORKS)('%s', (framework) => {
  /** Opens the page anew and waits until the browser has taken it over. */
  const open = async (): Promise<void> => {
    await pages.load(framework);
    await pages.view.evaluate(`(${tools.toString()})()`);
    await run(`
      for (let i = 0; i < 50 && rows().length === 10000; i += 1) await wait(100);
      return 0;`);
  };

  test('without a script all rows are there, and with it only a few, without a move', async () => {
    await pages.load(framework, false);
    await pages.view.evaluate(`(${tools.toString()})()`);
    const before = await run<{ rows: number; widths: number[]; height: number }>(
      'return { rows: rows().length, widths: widths(), height: height() };',
    );
    expect(before.rows).toBe(10_000);
    await open();
    const after = await run<typeof before>(
      'return { rows: rows().length, widths: widths(), height: height() };',
    );
    expect(after.rows).toBeLessThan(100);
    expect(after.widths).toEqual(before.widths);
    expect(Math.abs(after.height - before.height)).toBeLessThan(5);
  }, 60_000);

  test('wherever someone scrolls, there are rows, and the columns stay as wide', async () => {
    await open();
    const said = await run<{ blanks: number[]; most: number; widths: number[][]; end: number }>(`
      const blanks = [], widthsSeen = new Set();
      let most = 0;
      const look = () => {
        blanks.push(blank());
        most = Math.max(most, rows().length);
        widthsSeen.add(JSON.stringify(widths()));
      };
      for (const y of [200000, 3000, 440000, 100000]) {
        scrollTo(0, y);
        await wait();
        look();
      }
      for (let i = 0; i < 20; i += 1) {
        scrollBy(0, -300);
        await wait(30);
        look();
      }
      scrollTo(0, 1e9);
      await wait();
      look();
      return { blanks, most, widths: [...widthsSeen].map((one) => JSON.parse(one)), end: rows().at(-1) };`);
    expect(new Set(said.blanks)).toEqual(new Set([0]));
    expect(said.most).toBeLessThan(120);
    expect(said.widths).toHaveLength(1);
    expect(said.end).toBe(9999);
  }, 60_000);

  test('in a box that scrolls, and when something above it goes away', async () => {
    await open();
    const said = await run<{ above: number; box: number; middle: number }>(`
      await click('#above');
      const above = blank();
      await click('#box');
      document.querySelector('#frame').scrollTop = 100000;
      await wait();
      return { above, box: blank(), middle: middle() };`);
    expect(said.above).toBe(0);
    expect(said.box).toBe(0);
    expect(said.middle).toBeGreaterThan(2000);
    expect(said.middle).toBeLessThan(2400);
  }, 60_000);

  test('a screen reader hears how many rows there are, and the place of each', async () => {
    await open();
    const said = await run<Record<string, string | null>>(`
      scrollTo(0, 200000);
      await wait();
      const [first] = all('tbody > [data-row]');
      return {
        count: all('table')[0].getAttribute('aria-rowcount'),
        head: all('thead tr')[0].getAttribute('aria-rowindex'),
        first: String(Number(first.getAttribute('aria-rowindex')) - Number(first.dataset.row)),
        total: all('tfoot tr')[0].getAttribute('aria-rowindex'),
        gaps: [...new Set(all('[data-gap]').map((gap) => gap.getAttribute('aria-hidden')))].join(),
      };`);
    expect(said).toEqual({ count: '10002', head: '1', first: '2', total: '10002', gaps: 'true' });
  }, 60_000);

  test('sorting and choosing go over all rows, also those that are not there', async () => {
    await open();
    const said = await run<{ top: string; chosen: string; after: string; all: number }>(`
      scrollTo(0, 200000);
      await wait();
      all('tbody input')[5].click();
      const chosen = all('tbody input')[5].getAttribute('aria-label');
      await wait();
      await click('thead button');
      await click('thead button');
      scrollTo(0, 1500);
      await wait();
      const top = all('tbody > [data-row="0"] td:nth-of-type(3)')[0].textContent;
      const after = document.querySelector('output').textContent;
      await click('thead input');
      return { top, chosen, after, all: document.querySelector('output').textContent.split(' ').length };`);
    expect(said.top).toBe('9999');
    expect(said.chosen).toBe(`Choose ${said.after}`);
    expect(said.all).toBe(10_000);
  }, 60_000);

  test('the row with the focus stays, and Tab goes on from it', async () => {
    await open();
    const said = await run<{ before: string; after: string; next: boolean }>(`
      const button = () => document.activeElement.textContent;
      all('tbody [data-row="4"] td:last-child button')[0].focus();
      await wait();
      const before = button();
      scrollTo(0, 300000);
      await wait();
      return { before, after: button(), next: rows().includes(5) && blank() === 0 };`);
    expect(said).toEqual({ before: 'Edit r4', after: 'Edit r4', next: true });
  }, 60_000);

  test('a table that gets longer or shorter keeps the place on the page', async () => {
    await open();
    const said = await run<{ places: number[]; few: number; gaps: number[]; blank: number }>(`
      scrollTo(0, 5000);
      await wait();
      const places = [middle()];
      await click('#count');
      const few = all('tbody > tr').length;
      const place = () => Number(document.elementFromPoint(150, 300).closest('tr').querySelector('th').textContent.match(/Row (\\d+)/)[1]);
      places.push(place());
      const gaps = [all('[data-gap]').length];
      await click('#count');
      places.push(middle());
      gaps.push(all('[data-gap]').length);
      return { places, few, gaps, blank: blank() };`);
    expect(new Set(said.places).size).toBe(1);
    expect(said.few).toBe(150);
    expect(said.gaps).toEqual([0, 2]);
    expect(said.blank).toBe(0);
  }, 60_000);

  test('on paper are all rows, as soon as the browser asks for them, and after it few again', async () => {
    await open();
    const said = await run<{ now: number; after: number }>(`
      dispatchEvent(new Event('beforeprint'));
      const now = rows().length;
      dispatchEvent(new Event('afterprint'));
      await wait(500);
      return { now, after: rows().length };`);
    expect(said.now).toBe(10_000);
    expect(said.after).toBeLessThan(100);
  }, 60_000);

  test('in another width the rows are measured anew', async () => {
    await open();
    await run('scrollTo(0, 200000); await wait(); return 0;');
    await pages.view.resize(420, 600);
    const said = await run<{ blank: number; rows: number }>(
      'await wait(400); return { blank: blank(), rows: rows().length };',
    );
    await pages.view.resize(800, 600);
    expect(said.blank).toBe(0);
    expect(said.rows).toBeLessThan(120);
  }, 60_000);
});
