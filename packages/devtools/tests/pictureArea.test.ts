/** A picture of a part of the page, looked at in a real Chrome: what is where, dialogs and scrolling included. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { warmChrome } from '../../../tests/support/chrome';
import { chrome } from '../../icons/tests/page';

warmChrome();

/** Colors that are nowhere else on the page, so that a pixel tells what is there. */
const PAGE = `<!doctype html><meta charset="utf-8"><style>
html { scrollbar-width: none }
body { margin: 0; background: #ffffff }
#bar { position: sticky; top: 0; height: 30px; background: #ffff00 }
#top { height: 300px; background: #dddddd }
#red { width: 100px; height: 100px; margin-left: 50px; background: #ff0000 }
#pane { position: relative; height: 100px; overflow: auto; scrollbar-width: none; background: #eeeeee }
#head { position: sticky; top: 0; height: 20px; background: #008080 }
#pane i { display: block; height: 100px; background: #000080 }
#pane i + i { height: 300px; background: #808000 }
#long { height: 1500px; background: #00ff00 }
#fixed { position: fixed; right: 10px; bottom: 10px; width: 40px; height: 40px; background: #ff00ff }
#turned { transform: translateX(0); height: 50px }
#held { position: fixed; left: 300px; top: 5px; width: 20px; height: 20px; background: #804000 }
dialog { width: 100px; height: 60px; padding: 0; border: 0; outline: 0; background: #00ffff }
</style>
<div id="bar" style="color: red; position: sticky !important;"></div><div id="top"></div><div id="red"></div>
<div id="pane"><div id="head"></div><i></i><i></i></div>
<div id="turned"><div id="held"></div></div>
<div id="long"></div><iframe hidden srcdoc="<p>In a frame</p>"></iframe><div id="fixed"></div><dialog id="dialog"></dialog>`;

let view: Bun.WebView;
let server: Bun.Server<undefined>;
beforeAll(async () => {
  const { outputs } = await Bun.build({
    entrypoints: [new URL('../src/picture/index.ts', import.meta.url).pathname],
    target: 'browser',
    format: 'esm',
  });
  const script = await outputs[0]?.text();
  server = Bun.serve({
    port: 0,
    fetch: ({ url }) =>
      url.endsWith('/picture.js')
        ? new Response(script, { headers: { 'content-type': 'text/javascript' } })
        : new Response(PAGE, { headers: { 'content-type': 'text/html' } }),
  });
  view = chrome();
}, 60_000);
afterAll(async () => {
  view.close();
  await server.stop(true);
});

const KNOWN = [...new Set([...PAGE.matchAll(/#[0-9a-f]{6}/gu)].map(([color]) => color))];
const channels = (color: string): number[] =>
  [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
/** The color of the page that it is: a WebP is a step or two off. */
const named = (color: string): string =>
  KNOWN.find((one) =>
    channels(one).every((channel, i) => Math.abs(channel - (channels(color)[i] ?? 0)) <= 4),
  ) ?? color;

type Taken = { size: [number, number]; colors: string[] };

/** Opens the page, runs `before` in it, and gives the colors at `points` of the picture, in its pixels. */
async function take(
  options: string,
  points: readonly (readonly [number, number])[],
  { before = '', element = 'document.documentElement' } = {},
): Promise<Taken> {
  await view.navigate(server.url.href);
  const { size, colors } = await view.evaluate<Taken>(`(async () => {
    const { pictureOf } = await import('/picture.js');
    ${before};
    const { blob } = await pictureOf(${element}, ${options});
    const image = new Image();
    image.src = URL.createObjectURL(blob);
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const pen = canvas.getContext('2d');
    pen.drawImage(image, 0, 0);
    const colors = ${JSON.stringify(points)}.map(([x, y]) => {
      const [r, g, b, a] = pen.getImageData(x, y, 1, 1).data;
      return a === 0 ? 'none' : '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
    });
    return { size: [canvas.width, canvas.height], colors };
  })()`);
  return { size, colors: colors.map(named) };
}

describe.each(['png', 'webp', 'svg'])('%s', (format) => {
  test('shows the area alone, wherever it is on the page', async () => {
    const { size, colors } = await take(
      `{ format: '${format}', scale: 1, area: { x: 40, y: 320, width: 200, height: 60 } }`,
      [
        [5, 5],
        [20, 5],
        [20, 20],
        [105, 20],
        [115, 20],
      ],
    );
    expect(size).toEqual([200, 60]);
    // The gray ends at 330, and the red box is from 50 to 150
    expect(colors).toEqual(['#dddddd', '#dddddd', '#ff0000', '#ff0000', '#ffffff']);
  });

  test('is counted from the top of the page however far that is scrolled, with what is fixed and what sticks where it is seen', async () => {
    const { size, colors } = await take(
      `{ format: '${format}', scale: 1, area: { x: 0, y: 0, width: innerWidth, height: 1000 } }`,
      [
        [5, 5],
        [5, 195],
        [5, 215],
        [5, 235],
        [60, 340],
        [200, 295],
        [350, 200 + 300 - 30],
        [5, 900],
      ],
      { before: 'dialog.showModal(); dialog.style.margin = "80px auto"; scrollTo(0, 200)' },
    );
    expect(size[1]).toBe(1000);
    // The place that the bar has left is empty
    expect(colors.slice(0, 6)).toEqual([
      '#ffffff',
      '#dddddd',
      '#ffff00',
      '#dddddd',
      '#ff0000',
      '#00ffff',
    ]);
    expect(colors[7]).toBe('#00ff00');
  });
});

test('what is fixed at the bottom of the window is there in the picture too', async () => {
  const { colors } = await take(
    '{ scale: 1, area: { x: innerWidth - 60, y: scrollY + innerHeight - 60, width: 60, height: 60 } }',
    [
      [5, 5],
      [15, 15],
      [45, 45],
      [55, 55],
    ],
    { before: 'scrollTo(0, 700)' },
  );
  expect(colors).toEqual(['#00ff00', '#ff00ff', '#ff00ff', '#00ff00']);
});

test('what is fixed in a transformed element stays with that element', async () => {
  const { colors } = await take(
    '{ scale: 1, area: { x: 290, y: 530, width: 60, height: 40 } }',
    [
      [5, 15],
      [15, 15],
    ],
    { before: 'scrollTo(0, 400)' },
  );
  expect(colors).toEqual(['#ffffff', '#804000']);
});

test('a scrolled element shows what it shows on the page, its sticking head included', async () => {
  const { size, colors } = await take(
    '{ scale: 1 }',
    [
      [5, 10],
      [5, 40],
      [5, 80],
    ],
    { before: 'pane.scrollTop = 60', element: 'pane' },
  );
  expect(size[1]).toBe(100);
  expect(colors).toEqual(['#008080', '#000080', '#808000']);
});

test('an element with an area shows only what is in the element, and the margin is around the area', async () => {
  const { size, colors } = await take(
    "{ scale: 1, margin: 10, background: '#123456', area: { x: 40, y: 320, width: 50, height: 50 } }",
    [
      [5, 5],
      [25, 25],
    ],
    { element: 'red' },
  );
  expect(size).toEqual([70, 70]);
  expect(colors).toEqual(['#123456', '#ff0000']);
});

test('the color behind is only where the element paints nothing', async () => {
  const { colors } = await take(
    "{ scale: 1, margin: 10, background: '#123456' }",
    [
      [5, 5],
      [50, 50],
    ],
    { element: 'red' },
  );
  expect(colors).toEqual(['#123456', '#ff0000']);
});

test('a short page has its color in all of the area, as in the window', async () => {
  const { colors } = await take(
    "{ scale: 1, background: '#123456', area: { x: 0, y: 0, width: 200, height: 200 } }",
    [
      [5, 10],
      [5, 150],
    ],
    {
      before:
        "document.body.style.background = '#dddddd'; document.body.replaceChildren(red); red.style.margin = 0",
    },
  );
  expect(colors).toEqual(['#ff0000', '#dddddd']);
});

test('a long page is as sharp as asked for once it may have more pixels', async () => {
  const area = 'area: { x: 0, y: 0, width: 400, height: 12000 }';
  const usual = await take(`{ ${area} }`, []);
  expect(usual.size[0] * usual.size[1]).toBeLessThanOrEqual(4096 ** 2);
  expect(usual.size[1]).toBeLessThan(24_000);
  const { size, colors } = await take(`{ ${area}, maxPixels: 8192 ** 2 }`, [[100, 2000]]);
  expect(size).toEqual([800, 24_000]);
  expect(colors).toEqual(['#00ff00']);
}, 30_000);

test('more pixels than the browser draws is an error that says so', async () => {
  await expect(
    take('{ area: { x: 0, y: 0, width: 40000, height: 40000 }, maxPixels: Infinity }', []),
  ).rejects.toThrow('more pixels than this browser draws');
}, 30_000);

test('the page is as it was afterwards', async () => {
  await view.navigate(server.url.href);
  const [before, after] = await view.evaluate<[string, string]>(`(async () => {
    const { pictureOf } = await import('/picture.js');
    scrollTo(0, 200);
    const before = document.documentElement.outerHTML;
    await pictureOf(document.documentElement, { area: { x: 0, y: 0, width: 50, height: 50 } });
    return [before, document.documentElement.outerHTML];
  })()`);
  expect(after).toBe(before);
});

/** Lines of code as highlighters write them: the names in elements, the rest as text in one element. */
const CODE = (lines: number): string => `
  const line = (i) => '<b>const</b> value' + i + ' = <b>call</b>(<b>"text ' + i + '"</b>, <b>' + i + '</b>);';
  const code = document.createElement('code');
  code.style.cssText = 'display: block; white-space: pre';
  code.innerHTML = Array.from({ length: ${String(lines)} }, (_, i) => line(i)).join('\\n');
  document.body.replaceChildren(code)`;

test('each element of a long code is measured once, not once for each of its texts', async () => {
  const lines = 1000;
  await view.navigate(server.url.href);
  const calls = await view.evaluate<number>(`(async () => {
    const { pictureOf } = await import('/picture.js');
    ${CODE(lines)};
    const { getClientRects } = Range.prototype;
    let calls = 0;
    Range.prototype.getClientRects = function () {
      calls += 1;
      return getClientRects.call(this);
    };
    await pictureOf(document.documentElement);
    return calls;
  })()`);
  // Four names in each line, and the code itself
  expect(calls).toBe(lines * 4 + 1);
}, 30_000);

test.each([
  ['png', 65_535],
  ['webp', 16_383],
])(
  'a %s of a very long page has all of it, down to the end',
  async (format, most) => {
    const { size, colors } = await take(
      `{ format: '${format}', scale: 1, area: { x: 0, y: 0, width: 50, height: 80000 } }`,
      [
        [2, 5],
        [2, most - 5],
      ],
      {
        before:
          'document.body.innerHTML = \'<div id="red" style="height: 79000px; margin: 0"></div><div id="long"></div>\'',
      },
    );
    expect(size[1]).toBe(most);
    expect(colors).toEqual(['#ff0000', '#00ff00']);
  },
  30_000,
);
