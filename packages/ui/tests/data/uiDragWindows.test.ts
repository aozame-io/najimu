/** Drag and drop without a framework (`@najimu/ui/drag`): with other windows, in the way of the browser. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { setupDom, waitFor } from '../../../../tests/dom';
import {
  areaWith,
  byId,
  layOut,
  listHtml,
  point,
  press,
  seen,
  type Told,
} from '../../../../tests/dragPage';
import type { DragReceived, DragTransfer } from '../../drag/index';

setupDom();
const { dragArea } = await import('../../drag/index');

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
const TYPE = 'application/x-Test-tab';
const LISTS =
  listHtml('a', '0,0,100,200', ['1', '2', '3']) + listHtml('b', '200,0,100,200', ['4', '5']);
const BIN = '<div data-drop-place="bin" data-drag-label="Bin" data-at="400,0,100,100"></div>';

/** What a drag carries, as the browser gives it: the kinds in small letters. */
function carried(first: Record<string, string> = {}) {
  const data = new Map(Object.entries(first));
  return {
    effectAllowed: 'uninitialized',
    dropEffect: 'none',
    get types() {
      return [...data.keys()];
    },
    setData: (type: string, text: string) => void data.set(type.toLowerCase(), text),
    getData: (type: string) => data.get(type.toLowerCase()) ?? '',
  };
}
type Carried = ReturnType<typeof carried>;

function tell(
  kind: 'dragstart' | 'dragenter' | 'dragover' | 'dragleave' | 'drop' | 'dragend',
  [x, y]: readonly [x: number, y: number],
  dataTransfer: Carried,
  on: EventTarget = document.elementFromPoint(x, y) ?? document.body,
): Event {
  const event = new Event(kind, { bubbles: true, cancelable: true });
  on.dispatchEvent(Object.assign(event, { clientX: x, clientY: y, dataTransfer }));
  return event;
}

function draw(more: Partial<DragTransfer> = {}, html = LISTS + BIN) {
  const received: DragReceived[] = [];
  const onEnd = mock((_event: DragEvent, _ids: string[]): void => undefined);
  const transfer: DragTransfer = {
    type: TYPE,
    data: (ids) => JSON.stringify(ids),
    onReceive: (one) => void received.push(one),
    onEnd,
    ...more,
  };
  told = areaWith(dragArea, html, { transfer });
  return { ...told, received, onEnd };
}
const own = (): number => document.querySelectorAll('[data-drag-own]').length;

/** Presses an item, and lets the browser begin with it. */
async function take(id: string, at: readonly [number, number]): Promise<Carried> {
  await point('down', at);
  expect(byId(id).draggable).toBe(true);
  const data = carried();
  tell('dragstart', at, data, byId(id));
  return data;
}

describe('a drag that begins here', () => {
  test('carries only what the app says, and no text for other apps', async () => {
    draw();
    const data = await take('1', [10, 5]);
    expect(data.types).toEqual(['application/x-test-tab']);
    expect(data.getData(TYPE)).toBe('["1"]');
    expect(data.effectAllowed).toBe('move');
    expect(byId('1').dataset['dragging']).toBeUndefined(); // a change now would end it in Chrome
    tell('dragend', [10, 5], data);
  });
  test('moves in its window, and tells so only at its end', async () => {
    const { moves, onEnd } = draw();
    const data = await take('1', [10, 5]);
    const over = tell('dragover', [210, 5], data);
    expect([over.defaultPrevented, data.dropEffect]).toEqual([true, 'move']);
    expect(seen('b')).toBe('_45');
    expect(document.querySelector('[data-drag-preview]')).toBeNull(); // the browser shows it
    tell('drop', [210, 5], data);
    // An element that is gone hears of no `dragend`
    expect([moves.length, byId('1').isConnected]).toEqual([0, true]);
    tell('dragend', [210, 5], data, byId('1'));
    expect(moves).toEqual([
      { ids: ['1'], from: { list: 'a', index: 0 }, to: { list: 'b', index: 0 } },
    ]);
    expect(onEnd).not.toHaveBeenCalled();
    await waitFor(() => own() === 0);
    expect(byId('1').hasAttribute('draggable')).toBe(false);
  });
  test('beside the lists it still goes to the nearest one', async () => {
    const { moves } = draw();
    const data = await take('1', [10, 5]);
    expect(tell('dragover', [10, 600], data).defaultPrevented).toBe(true);
    tell('drop', [10, 600], data);
    tell('dragend', [10, 600], data);
    expect(moves[0]?.to).toEqual({ list: 'a', index: 2 });
  });
  test('out of the window the others go back, and the app gets the event itself', async () => {
    const { moves, onEnd } = draw();
    const data = await take('1', [10, 5]);
    tell('dragenter', [10, 45], data);
    tell('dragover', [10, 45], data);
    expect(seen('a')).toBe('2_3');
    tell('dragleave', [10, 45], data);
    expect(seen('a')).toBe('_23');
    const event = tell('dragend', [2000, 45], data, byId('1'));
    expect(onEnd.mock.calls).toEqual([[event as DragEvent, ['1']]]);
    expect([moves.length, own()]).toEqual([0, 0]);
    expect(seen('a')).toBe('123');
  });
  test('without a `dragend`, the next move of the mouse ends it', async () => {
    const { onEnd } = draw();
    const data = await take('1', [10, 5]);
    tell('dragover', [10, 45], data);
    await point('move', [10, 45], { buttons: 0 });
    expect([own(), byId('1').dataset['dragging'], onEnd.mock.calls.length]).toEqual([
      0,
      undefined,
      0,
    ]);
  });
  test('a finger, and a handle that is a button, go the other way', async () => {
    const { moves } = draw();
    byId('2').innerHTML = '<button data-drag-handle>Move</button>';
    await point('down', [10, 25], {}, byId('2').querySelector('button') ?? undefined);
    expect(byId('2').hasAttribute('draggable')).toBe(false);
    await point('move', [10, 100]);
    await point('up', [10, 100]);
    expect(moves).toHaveLength(1);
    await point('down', [10, 5], { type: 'touch' });
    expect(document.querySelector('[draggable]')).toBeNull();
    await point('up', [10, 5], { type: 'touch' });
  });
});

describe('what comes from another window', () => {
  const data = (): Carried => carried({ 'application/x-test-tab': '["9"]' });
  test('gets room in a list, and the app hears where it was let go', async () => {
    const { received, moves, onEnd } = draw();
    const guest = data();
    expect(tell('dragover', [10, 25], guest).defaultPrevented).toBe(true);
    expect(seen('a')).toBe('1_23');
    expect(tell('drop', [10, 25], guest).defaultPrevented).toBe(true);
    expect(received).toEqual([{ data: '["9"]', to: { list: 'a', index: 1 } }]);
    expect([moves.length, onEnd.mock.calls.length]).toEqual([0, 0]);
    await waitFor(() => own() === 0);
  });
  test('comes onto a place, with where in it', () => {
    const { received } = draw();
    const guest = data();
    tell('dragover', [450, 50], guest);
    expect(byId('bin').dataset['dragOver']).toBe('');
    tell('drop', [450, 50], guest);
    expect(received).toEqual([{ data: '["9"]', onto: 'bin', at: { x: 50, y: 50 } }]);
    expect(byId('bin').dataset['dragOver']).toBeUndefined();
  });
  test('takes its room along when it leaves', () => {
    draw();
    const guest = data();
    tell('dragenter', [10, 25], guest);
    tell('dragover', [10, 25], guest);
    // From one thing to the next: what was entered comes first
    const [one, two] = [byId('2'), byId('3')];
    tell('dragenter', [10, 45], guest, two);
    tell('dragleave', [10, 25], guest, one);
    expect(own()).toBe(1);
    tell('dragleave', [10, 45], guest, two);
    expect(own()).toBe(0);
  });
  test('of another kind, or without `onReceive`, is left alone', () => {
    const { area } = draw();
    const files = carried({ Files: '' });
    expect(tell('dragover', [10, 25], files).defaultPrevented).toBe(false);
    area.stop();
    document.body.replaceChildren();
    draw({ onReceive: undefined });
    expect(tell('dragover', [10, 25], data()).defaultPrevented).toBe(false);
    expect(own()).toBe(0);
  });
});

describe('a window of its own', () => {
  test('is a choice of the menu, when the app has one to offer', () => {
    const onNewWindow = mock((_ids: string[]): void => undefined);
    const { area, said } = draw({ onNewWindow });
    expect(area.choices('2').newWindow).toBe(true);
    expect(area.move('2', 'newWindow')).toBe(true);
    expect(onNewWindow.mock.calls).toEqual([[['2']]]);
    expect(said).toEqual(['2, new window']);
  });
  test('is none else', () => {
    const { area } = draw();
    expect([area.choices('2').newWindow, area.move('2', 'newWindow')]).toEqual([false, false]);
  });
});

test('a handle with `shift` leaves the arrows alone to the app', () => {
  const { moves } = draw();
  byId('1').innerHTML = '<b data-drag-handle="large" data-drag-keys="shift" tabindex="0">1</b>';
  const handle = byId('1').querySelector('b') ?? document.body;
  expect(press(handle, 'ArrowDown').defaultPrevented).toBe(false);
  expect(press(handle, 'ArrowDown', { shiftKey: true }).defaultPrevented).toBe(true);
  expect(moves.map(({ to }) => to.index)).toEqual([1]);
});

test('a refused place around its own list is like nothing: half a way out still moves it', async () => {
  told = areaWith(
    dragArea,
    `<div data-drop-place="a" data-drag-label="A" data-at="0,0,300,300">${LISTS}</div>`,
    { canDrop: (_ids, to) => to !== 'a' },
  );
  await point('down', [10, 5]);
  await point('move', [10, 250]);
  await point('up', [10, 250]);
  expect(told.moves[0]?.to).toEqual({ list: 'a', index: 2 });
  expect(told.area.choices('4').others).toEqual([]);
});
