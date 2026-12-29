/** Widgets of a `WidgetDashboard` that are dragged and pulled, or moved with the keys. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/dom';
import { layOut, point, press } from '../../../tests/dragPage';
import { all, clear, named, one } from '../../../tests/stage';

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

  /** 16 columns of 60 px, and rows of 40 px, with the gaps in them. */
  const page = (): void => {
    undo = layOut();
    Object.assign(one('[data-widget-grid]').dataset, { at: '0,100,948,800' });
    Object.assign(widget('a').dataset, { at: '0,100,168,108' });
    Object.assign(named('Add Clock').dataset, { at: '1000,0,200,60' });
  };
  test('one from the list goes to the cell below the pointer, which shows on the way', async () => {
    const { last } = edit();
    page();
    await point('down', [1010, 10], {}, named('Add Clock'));
    await point('move', [130, 230]);
    await flush();
    const target = one('.najimu-target');
    expect([target.style.gridColumn, target.style.gridRow]).toEqual(['3 / span 3', '4 / span 3']);
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    await flush();
    expect(all('.najimu-target')).toHaveLength(0);
    await point('down', [1010, 10], {}, named('Add Clock'));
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
    frame.dataset['at'] = '0,100,168,108';
    const pointer = (kind: string, clientX: number, clientY: number, button = 0): Event =>
      Object.assign(new Event(`pointer${kind}`, { bubbles: true }), { clientX, clientY, button });
    const corner = named('Resize Orders');
    const pull = async (x: number, y: number, end = 'up', button = 0): Promise<string> => {
      corner.dispatchEvent(pointer('down', 160, 200, button));
      dispatchEvent(pointer('move', x, y));
      await flush();
      const [now = ''] = cells();
      dispatchEvent(pointer(end, x, y));
      await flush();
      return now;
    };
    expect(await pull(280, 230)).toBe('a 1,1 5x4');
    expect(frame.style.getPropertyValue('--sized-width')).toBe('288px');
    expect(last()[0]).toMatchObject({ width: 5, height: 4 });
    expect(await pull(400, 400, 'cancel')).toBe('a 1,1 7x8');
    expect(await pull(400, 400, 'up', 2)).toBe('a 1,1 5x4');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
