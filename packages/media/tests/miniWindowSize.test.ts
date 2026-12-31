/** How wide the small window is, and how it is sent to the corner. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, waitFor } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import type { MiniWindowState } from '../src/stage/miniWindow';
import { box, FakeIntersectionObserver, press, setup } from './miniWindowPage';

const ui = await import('../src/index');
const { jsx } = await import('../../../tests/support/preact');

beforeEach(() => {
  Object.assign(globalThis, { IntersectionObserver: FakeIntersectionObserver });
});
afterEach(clear);

describe('a mini window', () => {
  test('its inner edge changes how wide it is, with the pointer and the keys', async () => {
    const { start } = setup({});
    start();
    await flush(120);
    const edge = named('Resize Harbor talk');
    expect([edge.getAttribute('role'), edge.tabIndex, edge.getAttribute('aria-valuenow')]).toEqual([
      'separator',
      0,
      '320',
    ]);
    const key = async (name: string): Promise<string> => {
      const { width } = box().style;
      edge.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
      // A busy machine takes longer than any fixed time
      await waitFor(() => box().style.width !== width);
      await flush(120); // what the next key goes from comes a moment after it
      return box().style.width;
    };
    // At the end of the window it grows to the left
    expect(await key('ArrowLeft')).toBe('336px');
    expect(await key('ArrowRight')).toBe('320px');
    expect(await key('Home')).toBe('240px');
    box().getBoundingClientRect = (): DOMRect => new DOMRect(700, 400, 300, 200);
    edge.setPointerCapture = (): void => {};
    const pointer = (type: string, clientX: number): void => {
      edge.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX }));
    };
    pointer('pointerdown', 700);
    pointer('pointermove', 550);
    pointer('pointerup', 550);
    await flush(120);
    // Wide enough now for the button to make it smaller
    expect([box().style.width, edge.getAttribute('aria-valuenow')]).toEqual(['450px', '450']);
    press('Smaller');
    press('Move to another corner');
    await flush(120);
    // At the start it grows to the right
    expect(edge.className).toBe('najimu-edge is-start');
    expect(await key('ArrowRight')).toBe('336px');
  });
  test('is no wider than the window has room for', async () => {
    const { start } = setup({});
    start();
    await flush(120);
    box().style.maxWidth = '366px';
    globalThis.dispatchEvent(new Event('resize'));
    press('Larger');
    await flush(120);
    const edge = named('Resize Harbor talk');
    expect([edge.getAttribute('aria-valuenow'), edge.getAttribute('aria-valuemax')]).toEqual([
      '366',
      '366',
    ]);
    edge.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flush(120);
    expect(box().style.width).toBe('350px');
  });
  test('is sent to the corner while its place is on the screen, and brought back', async () => {
    const { mini, start } = setup({ slot: true });
    start();
    await flush(120);
    expect(mini().docked).toBe(false);
    mini().dock();
    await flush(120);
    expect([mini().docked, one('.najimu-jump').textContent]).toEqual([
      true,
      'Harbor talk is in the small window',
    ]);
    // Bringing the content up to date does not bring it back
    start();
    await flush(120);
    expect(mini().docked).toBe(true);
    one('.najimu-slot').scrollIntoView = (): void => {};
    press('Back to its place');
    await flush(120);
    expect(mini().docked).toBe(false);
    // Closed there and shown again, it begins at its place
    mini().dock();
    mini().close();
    start();
    await flush(120);
    expect(mini().docked).toBe(false);
    mini().close();
    mini().dock();
    await flush(120);
    expect(mini().docked).toBe(false);
  });
  test('a player in it has a button for the corner, only while it is at its place', async () => {
    let mini: MiniWindowState | undefined;
    function Watch() {
      mini = ui.useMiniWindow();
      return jsx(ui.MiniWindowSlot, { name: 'talk' });
    }
    draw(ui.MiniWindowHost, { children: jsx(Watch, {}) });
    mini?.show({
      name: 'talk',
      title: 'Harbor talk',
      content: jsx(ui.Video, { src: '/talk.mp4', title: 'The talk' }),
    });
    await flush(120);
    press('Small window');
    await flush(120);
    expect([mini?.docked, document.activeElement === box()]).toEqual([true, true]);
    expect(all('[aria-label="Small window"]')).toHaveLength(0);
  });
});
