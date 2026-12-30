/** `drawOnPage` in the hand of a test (happy-dom): a page with one button, and a pen, a finger or the keys over it. */
import { beforeAll, beforeEach } from 'bun:test';

import { setupDom, waitFor } from '../../../tests/support/dom';
import type { Board, Pen, Tool } from '../src/draw/index';

setupDom('<main><button id="save">Save</button></main>');
const { drawOnPage } = await import('../src/draw/index');

/** What the page was told: what the buttons can do, and that the user is done. */
export const sent: unknown[][] = [];
let made: Board | undefined;
export const board = (): Board => {
  if (made === undefined) throw new Error('no board yet');
  return made;
};

export const host = (): HTMLElement | null => document.querySelector('[data-najimu-draw]');
export const all = (selector: string): Element[] => [
  ...(host()?.shadowRoot?.querySelectorAll(selector) ?? []),
];
export const only = (selector: string): HTMLElement => {
  const [el] = all(selector);
  if (el === undefined) throw new Error(`no ${selector}`);
  return el as HTMLElement;
};
export const shapes = (): Element[] => all('.board > *');
export const paths = (): (string | null | undefined)[] =>
  shapes().map((el) => el.querySelector('path')?.getAttribute('d'));
export const field = (): HTMLTextAreaElement => only('textarea') as HTMLTextAreaElement;

export const take = (tool: Tool, pen: Partial<Pen> = {}): void =>
  board().take({ tool, color: '#e5232e', width: 4, ...pen });

type Init = PointerEventInit & { x?: number; y?: number };
export function point(
  type: string,
  { x = 0, y = 0, ...init }: Init = {},
  on = only('.glass'),
): Event {
  const event = new PointerEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    pointerId: 1,
    pointerType: 'mouse',
    ...init,
  });
  on.dispatchEvent(event);
  return event;
}
export function drag(points: [number, number][], init: Init = {}): void {
  const [first = [0, 0], ...rest] = points;
  point('pointerdown', { x: first[0], y: first[1], ...init });
  rest.forEach(([x, y]) => {
    point('pointermove', { x, y, ...init });
  });
  const [x, y] = points.at(-1) ?? first;
  point('pointerup', { x, y, ...init });
}
export function press(
  key: string,
  init: KeyboardEventInit = {},
  on = only('.glass'),
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  on.dispatchEvent(event);
  return event;
}

beforeAll(async () => {
  made = drawOnPage({
    can: (can) => void sent.push(['can', can]),
    close: () => void sent.push(['close']),
    label: () => 'Text',
  });
  HTMLElement.prototype.setPointerCapture = () => undefined;
  document.elementsFromPoint = () => [...document.querySelectorAll('#save')];
  take('pen');
  await waitFor(() => host() !== null);
});

let pages = 0;
beforeEach(() => {
  // A page of its own for each test, with nothing on it
  pages += 1;
  board().open(`page-${String(pages)}`);
  document.elementsFromPoint = () => [...document.querySelectorAll('#save')];
  take('pen');
  sent.length = 0;
});
