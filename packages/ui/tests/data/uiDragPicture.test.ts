/** What is dragged turns into something else over a place: a card of a palette into what it adds. */
import { afterEach, beforeEach, expect, test } from 'bun:test';

import { setupDom, waitFor } from '../../../../tests/support/dom';
import { areaWith, byId, layOut, point, type Told } from '../../../../tests/support/dragPage';

setupDom();
const { dragArea } = await import('../../src/drag/index');

let told: Told | undefined;
let undo = (): void => undefined;
beforeEach(() => {
  undo = layOut();
});
afterEach(() => {
  told?.area.stop();
  document.body.replaceChildren();
  undo();
});

test('a card of a palette is something else over a place, and does not go back once it was let go', async () => {
  const drops: string[] = [];
  let shown: HTMLElement | undefined;
  const made = (text: string): HTMLElement => {
    const el = document.createElement('p');
    el.textContent = text;
    byId('board').append(el);
    return el;
  };
  told = areaWith(
    dragArea,
    '<div data-drag-item="card" id="card" data-at="0,0,100,40">Card</div>' +
      '<div data-drop-place="board" id="board" data-at="200,0,400,400"></div>',
    {
      picture: () => ({ width: 200, height: 80, element: shown }),
      onDrop: ({ at }) => {
        drops.push(`${String(at.x)},${String(at.y)}`);
        shown = made('In its place');
      },
    },
  );
  const preview = (): HTMLElement | null => document.querySelector('[data-drag-preview]');
  const look = (): (string | null | undefined)[] => [
    preview()?.textContent,
    preview()?.style.width,
    preview()?.style.left,
  ];
  await point('down', [50, 10]);
  await point('move', [60, 100]);
  expect(look()).toEqual(['Card', '100px', '0px']);
  shown = made('Widget');
  await point('move', [400, 100]);
  // Held at the same part of it: the middle, a quarter from the top
  expect(look()).toEqual(['Widget', '200px', '-50px']);
  shown.textContent = 'Drawn';
  await waitFor(() => preview()?.textContent === 'Drawn');
  await point('move', [60, 100]);
  expect(look()).toEqual(['Card', '100px', '0px']);
  await point('move', [400, 100]);
  await point('up', [400, 100]);
  expect(drops).toEqual(['100,80']);
  await waitFor(() => preview() === null);
  const left = [...document.querySelectorAll<HTMLElement>('#card, p')];
  expect(left.map(({ style }) => style.opacity)).toEqual(['', '', '']);
});
