/**
 * `@najimu/charts/styles/barChart.css` is for a page that takes in the CSS of the charts it has, as text. Each
 * of these files has to be enough for its chart, and several of them have to go together in any order.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { warmChrome } from '../../../tests/support/chrome';
import { PACK_TIME } from '../../../tests/support/packed';
import { openCharts, type ChartPage } from './chartPage';

warmChrome();

let page: ChartPage;
let base = '';
let whole = '';
const alone = new Map<string, string>();

beforeAll(async () => {
  page = await openCharts();
  // The tokens: a page has them once, whatever is on it
  base = await page.css('core/styles.css');
  whole = await page.css('charts/styles.css');
  await Promise.all(
    page.charts.map(async (chart) =>
      alone.set(chart, await page.css(`charts/styles/${chart}.css`)),
    ),
  );
  await Bun.sleep(500);
  await page.view.evaluate(`(${prepare.toString()})(${JSON.stringify(base + whole)})`);
}, PACK_TIME);
afterAll(() => page.close());

/** Runs in the page: marks one of each kind of element, and gives `lookOf`, which says how these are drawn with some CSS. */
function prepare(css: string): void {
  const style = document.createElement('style');
  const still = document.createElement('style');
  // Whether the page has a scrollbar would change how wide the charts are
  still.textContent = `* { transition: none !important; animation: none !important; }
    html { overflow-y: scroll; }`;
  document.head.append(style, still);
  document.querySelectorAll('details').forEach((el) => {
    el.open = true;
  });
  const kinds = new Map<string, Element>();
  document.querySelectorAll('section *').forEach((el) => {
    const parents = [el, el.parentElement, el.parentElement?.parentElement];
    const own = parents.map((each) =>
      [each?.localName, each?.getAttribute('class'), ...(each?.getAttributeNames() ?? [])].join(
        ',',
      ),
    );
    const key = [el.closest('section')?.dataset['chart'], ...own].join('>');
    if (!kinds.has(key)) kinds.set(key, el);
  });
  const elements = [...kinds.values()];
  elements.forEach((el) => {
    el.toggleAttribute('data-kind', true);
  });
  Object.assign(globalThis, {
    lookOf: (text: string, chart?: string): [name: string, look: string][] => {
      style.textContent = text;
      // The others would move it, as they are higher or lower without their own CSS
      document.querySelectorAll('section').forEach((box) => {
        box.hidden = chart !== undefined && box.dataset['chart'] !== chart;
      });
      return elements
        .filter((el) => chart === undefined || el.closest('section')?.dataset['chart'] === chart)
        .flatMap((el) => {
          const name = `${el.localName}.${el.getAttribute('class')}`;
          return [undefined, '::before', '::after'].map((part): [string, string] => {
            const computed = getComputedStyle(el, part);
            // Most have nothing before and after them
            if (part !== undefined && computed.content === 'none') return [name + part, 'none'];
            const look = [...computed]
              .filter((property) => !property.startsWith('--'))
              .map((property) => `${property}: ${computed.getPropertyValue(property)}`);
            return [name + (part ?? ''), look.join('; ')];
          });
        });
    },
  });
  style.textContent = css;
}

/** Runs in the page: what looks different with `css` than with `expected`. */
function differences(expected: string, css: string, chart?: string): string[] {
  const { lookOf } = globalThis as unknown as {
    lookOf: (text: string, chart?: string) => [string, string][];
  };
  const was = lookOf(expected, chart);
  const found = lookOf(css, chart).flatMap(([name, look], at) => {
    const before = was[at]?.[1].split('; ') ?? [];
    const now = new Set(look.split('; '));
    return before.filter((line) => !now.has(line)).map((line) => `${name} ${line}`);
  });
  return [String(was.length), ...new Set(found)];
}

async function compare(css: string, chart?: string): Promise<{ count: number; found: string[] }> {
  const given = [base + whole, base + css, chart].map((each) => JSON.stringify(each)).join(', ');
  const text = await page.view.evaluate<string>(
    `JSON.stringify((${differences.toString()})(${given}))`,
  );
  const [count, ...found] = JSON.parse(text) as string[];
  return { count: Number(count), found: found.slice(0, 20) };
}

/** Puts the pointer and the focus on all that has a look for them at once, as the developer tools do. */
async function touchAll(states: readonly string[]): Promise<void> {
  const { view } = page;
  if (states.length === 0) return;
  const touched = whole.matchAll(/(?<name>\.[\w-]+):(?:hover|focus|is\()/gu);
  const names = new Set(Array.from(touched, ({ groups }) => groups?.['name'] ?? ''));
  expect(names.size).toBeGreaterThan(15);
  await view.cdp('DOM.enable');
  await view.cdp('CSS.enable');
  const { root } = await view.cdp<{ root: { nodeId: number } }>('DOM.getDocument');
  const { nodeIds } = await view.cdp<{ nodeIds: number[] }>('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: `:is(${[...names].join(',')})[data-kind]`,
  });
  // oxlint-disable-next-line no-restricted-syntax -- 1 つのページは、命令を 1 つずつ受ける
  for (const nodeId of nodeIds)
    // oxlint-disable-next-line no-await-in-loop -- 同上
    await view.cdp('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states });
}

test('every chart has a stylesheet of its own, much smaller than that of all', () => {
  const names = [...alone.keys()].toSorted();
  expect(names).toContain('barChart');
  alone.forEach((css, name) => {
    expect(css, name).toStartWith('@layer najimu {');
    // Text that goes into a page cannot fetch the rest
    expect(css, name).not.toContain('@import');
    expect(css, name).toContain('--najimu-chart-8:');
    expect(css.length, name).toBeLessThan(whole.length / 2);
  });
});

const TOUCHED = ['hover', 'focus', 'focus-visible', 'focus-within'];

describe.each([
  { what: 'at rest', states: [], width: '' },
  { what: 'in a narrow place', states: [], width: '300px' },
  {
    what: 'in a narrow place, under the pointer and with the focus',
    states: TOUCHED,
    width: '300px',
  },
  { what: 'under the pointer and with the focus', states: TOUCHED, width: '' },
])('$what', ({ states, width }) => {
  beforeAll(async () => {
    await page.view.evaluate(
      `document.querySelectorAll('section').forEach((box) => { box.style.width = '${width}'; })`,
    );
    await touchAll(states);
  }, 60_000);

  test('a chart looks the same with its own stylesheet alone', async () => {
    // oxlint-disable-next-line no-restricted-syntax -- 1 つのページで、順に比べる
    for (const [chart, css] of alone) {
      // oxlint-disable-next-line no-await-in-loop -- 同上
      const { count, found } = await compare(css, chart);
      expect(count, chart).toBeGreaterThan(10);
      expect(found, chart).toEqual([]);
    }
  }, 60_000);

  /**
   * This stands for every choice of charts too. The CSS of a chart meets the shared part again after it in one of the
   * two orders, and that is all another chart can do to it: the rest of its CSS has names of its own.
   */
  test('the stylesheets of all charts go together in any order', async () => {
    const all = [...alone.values()];
    const inOrder = await compare(all.join('\n'));
    expect(inOrder.found).toEqual([]);
    const reversed = await compare(all.toReversed().join('\n'));
    expect(reversed.found).toEqual([]);
  }, 60_000);

  test('without the shared part, a chart does look different', async () => {
    const shared = await page.css('charts/pieces/chart.css');
    const own = (alone.get('scatterChart') ?? '').replace(shared.slice(16, -3), '');
    expect(own.length).toBeLessThan(alone.get('scatterChart')?.length ?? 0);
    const { found } = await compare(own, 'scatterChart');
    expect(found).not.toEqual([]);
  }, 60_000);
});

/** Runs in the page, after the last test above, with the pointer on everything: the charts whose tips still show. */
function tipsAfterEscape(css: string): string[] {
  document.querySelectorAll('.najimu-chart').forEach((el) => {
    el.classList.add('najimu-chart-is-quiet');
  });
  (globalThis as unknown as { lookOf: (text: string) => unknown }).lookOf(css);
  const tips = [...document.querySelectorAll('.najimu-chart-tip[data-kind]')];
  const shown = tips.filter((el) => getComputedStyle(el).display !== 'none');
  return [
    String(tips.length),
    ...new Set(shown.map((el) => el.closest('section')?.dataset['chart'] ?? '')),
  ];
}

test('Escape puts the numbers away in every chart', async () => {
  const text = await page.view.evaluate<string>(
    `JSON.stringify((${tipsAfterEscape.toString()})(${JSON.stringify(base + whole)}))`,
  );
  const [count, ...found] = JSON.parse(text) as string[];
  expect(Number(count)).toBeGreaterThan(5);
  expect(found).toEqual([]);
});
