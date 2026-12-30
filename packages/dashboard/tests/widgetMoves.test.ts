/** Widgets of a `WidgetDashboard` that are dragged and pulled, or moved with the keys. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { layOut, point, press } from '../../../tests/support/dragPage';
import { all, clear, named, one } from '../../../tests/support/stage';

setupDom();
const { cells, edit, said, widget } = await import('./widgetPage');

let undo: (() => void) | undefined;
afterEach(() => {
  undo?.();
  undo = undefined;
  mock.restore();
  clear();
});

describe('moving', () => {
  test('the arrows take one a cell further, and stop at the edge', async () => {
    const { onChange } = edit();
    named('Edit Orders').focus();
    press(named('Edit Orders'), 'ArrowRight');
    await flush();
    expect(cells()).toEqual(['a 2,1 3x3', 'c 7,1 3x3']);
    expect([said(), document.activeElement?.getAttribute('aria-label')]).toEqual([
      'Orders, column 2, row 1',
      'Edit Orders',
    ]);
    press(named('Edit Orders'), 'ArrowUp');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  test('the arrows on the corner change the size, as far as the app allows', async () => {
    const { onChange } = edit();
    press(named('Resize Orders'), 'ArrowDown');
    await flush();
    expect([cells()[0], said()]).toEqual(['a 1,1 3x4', 'Orders, 3 wide, 4 high']);
    press(named('Resize Orders'), 'ArrowLeft');
    await flush();
    press(named('Resize Orders'), 'ArrowLeft');
    await flush();
    expect(cells()[0]).toBe('a 1,1 2x4');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(all('[aria-label="Resize Clock"]')).toHaveLength(0);
  });

  /** 60 columns of 60 px, and rows of 40 px, with 16 px between two widgets. */
  const page = (): void => {
    undo = layOut();
    Object.assign(one('[data-widget-grid]').dataset, { at: '0,100,3584,800' });
    Object.assign(widget('a').dataset, { at: '0,100,164,104' });
    Object.assign(one('[data-drag-item="new:clock"]').dataset, { at: '4000,0,200,60' });
  };
  test('one from the list goes to the cell below the pointer, which shows on the way', async () => {
    const { last } = edit();
    page();
    await point('down', [4010, 10], {}, named('Add Clock'));
    await point('move', [130, 230]);
    await flush();
    const target = one('.najimu-target');
    expect([target.style.gridColumn, target.style.gridRow]).toEqual(['3 / span 3', '4 / span 3']);
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    await flush();
    expect(all('.najimu-target')).toHaveLength(0);
    await point('down', [4010, 10], {}, named('Add Clock'));
    await point('move', [130, 230]);
    await point('up', [130, 230]);
    await flush(20);
    expect(last().map(({ id, column, row }) => [id, column, row])).toEqual([
      ['a', 1, 1],
      ['c', 7, 1],
      ['clock', 3, 4],
    ]);
    expect(said()).toBe('Clock, column 3, row 4');
  });
  test('the corner follows the pointer, and the size is whole cells', async () => {
    const { onChange, last } = edit();
    page();
    const frame = one('[data-widget="a"] [data-widget-frame]');
    frame.dataset['at'] = '0,100,164,104';
    const pointer = (kind: string, clientX: number, clientY: number, button = 0): Event =>
      Object.assign(new Event(`pointer${kind}`, { bubbles: true }), { clientX, clientY, button });
    const corner = named('Resize Orders');
    let wide = '';
    const pull = async (x: number, y: number, end = 'up', button = 0): Promise<string> => {
      corner.dispatchEvent(pointer('down', 160, 200, button));
      dispatchEvent(pointer('move', x, y));
      await flush();
      const [now = ''] = cells();
      wide = frame.style.getPropertyValue('--sized-width');
      dispatchEvent(pointer(end, x, y));
      await flush();
      return now;
    };
    expect(await pull(280, 230)).toBe('a 1,1 5x4');
    expect([wide, frame.style.getPropertyValue('--sized-width')]).toEqual(['284px', '']);
    expect(last()[0]).toMatchObject({ width: 5, height: 4 });
    expect(await pull(400, 400, 'cancel')).toBe('a 1,1 9x9');
    expect(await pull(400, 400, 'up', 2)).toBe('a 1,1 5x4');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('it can be pulled at each side and each corner, and the other sides stay', async () => {
    edit([{ id: 'a', widget: 'orders', column: 5, row: 5, width: 4, height: 4 }]);
    page();
    const frame = one('[data-widget="a"] [data-widget-frame]');
    frame.dataset['at'] = '240,260,224,144';
    const pull = async (name: string, x: number, y: number): Promise<string> => {
      const by = { clientX: 0, clientY: 0, button: 0 };
      const event = (kind: string, more: object): Event =>
        Object.assign(new Event(`pointer${kind}`, { bubbles: true }), by, more);
      one(`[data-widget="a"] .${name}`).dispatchEvent(event('down', {}));
      dispatchEvent(event('move', { clientX: x, clientY: y }));
      await flush();
      const [now = ''] = cells();
      dispatchEvent(event('cancel', {}));
      await flush();
      return now;
    };
    expect(await pull('is-before:not(.is-above, .is-below)', -60, 9)).toBe('a 4,5 5x4');
    expect(await pull('is-above:not(.is-before, .is-aside)', 9, 40)).toBe('a 5,6 4x3');
    expect(await pull('is-before.is-above', -60, -40)).toBe('a 4,4 5x5');
    expect(await pull('is-aside.is-above', 60, -40)).toBe('a 5,4 5x5');
    expect(await pull('is-before.is-below', -60, 40)).toBe('a 4,5 5x5');
    // A little is enough for one more, and a hair is not
    expect(await pull('is-aside:not(.is-above, .is-below)', 15, 0)).toBe('a 5,5 5x4');
    expect(await pull('is-aside:not(.is-above, .is-below)', 5, 0)).toBe('a 5,5 4x4');
  });

  test('let go a little beside the dashboard, it goes to its edge, and not back', async () => {
    const { last } = edit();
    page();
    Object.assign(one('[data-drag-item="a"]').dataset, { at: '0,100,164,104' });
    await point('down', [80, 150], {}, named('Edit Orders'));
    await point('move', [200, 300]);
    await point('move', [40, 340], {}, document.body);
    await point('move', [-300, 340], {}, document.body);
    await point('up', [-300, 340], {}, document.body);
    await flush(20);
    const moved = last().find(({ id }) => id === 'a');
    expect(moved?.column).toBe(1);
    expect(moved?.row).toBeGreaterThan(3);
  });
  test('a new one can be put back into the list', async () => {
    const { onChange } = edit();
    page();
    await point('down', [4010, 10], {}, named('Add Clock'));
    await point('move', [130, 230]);
    // Beside both, it stays at the edge
    Object.assign(one('*').dataset, { at: '0,0,5000,5000' });
    Object.assign(one('[data-widget-list]').dataset, { at: '4000,1000,300,600' });
    await point('move', [130, 2000], {}, document.body);
    expect(one('.najimu-target').style.gridColumn).toBe('3 / span 3');
    await point('move', [4010, 1500]);
    expect(all('.najimu-target')).toHaveLength(0);
    await point('up', [4010, 1500]);
    await flush(20);
    expect(onChange).not.toHaveBeenCalled();
  });
  test('it gets no smaller than what is in it, and says so', async () => {
    const { onChange } = edit();
    const content = one('[data-widget="a"] [data-widget-content]');
    page();
    // It needs 60 px, whatever the frame is
    const highest = (): number => {
      const frame = one('[data-widget="a"] [data-widget-frame]');
      return Number.parseFloat(frame.style.getPropertyValue('--sized-height')) || 104;
    };
    Object.defineProperty(content, 'clientHeight', { configurable: true, get: highest });
    Object.defineProperty(content, 'scrollHeight', {
      configurable: true,
      get: () => Math.max(100, highest()),
    });
    press(named('Resize Orders'), 'ArrowUp');
    await flush();
    expect(said()).toBe('Orders cannot get smaller');
    expect(onChange).not.toHaveBeenCalled();
  });
});
