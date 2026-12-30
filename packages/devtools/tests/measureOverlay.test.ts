/** The boxes that the tools over a page draw on an element (happy-dom). */
import { afterEach, describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';

setupDom();

type Place = { left: string; top: string; width: string; height: string };
const placeOf = ({ style }: HTMLElement): Place => ({
  left: style.left,
  top: style.top,
  width: style.width,
  height: style.height,
});
const at = (left: number, top: number, width: number, height: number): Place => ({
  left: `${String(left)}px`,
  top: `${String(top)}px`,
  width: `${String(width)}px`,
  height: `${String(height)}px`,
});
const all = (root: ParentNode, selector: string): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>(selector),
];
function boxed(rect: DOMRect): HTMLElement {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => rect;
  document.body.append(el);
  return el;
}
afterEach(() => {
  document.body.replaceChildren();
});

describe('the boxes of an element', () => {
  const move = (): void => {
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 1, clientY: 1 }));
  };
  const target = (rect: DOMRect): HTMLElement => {
    const el = boxed(rect);
    Object.assign(el.style, { margin: '1px 2px 3px 4px', padding: '10px 20px' });
    Object.entries({ top: 5, right: 6, bottom: 7, left: 8 }).forEach(([side, width]) => {
      el.style.setProperty(`border-${side}-width`, `${String(width)}px`);
    });
    return el;
  };

  test('margin, border, padding and content are where the browser lays them out', async () => {
    const { createHoverOverlay } = await import('../src/page/index');
    const overlay = createHoverOverlay({ name: 'najimuTest', label: () => 'x' });
    const el = target(new DOMRect(100, 200, 300, 150));
    let under: Element | null = el;
    document.elementFromPoint = () => under;
    overlay.enable();
    move();
    const root = document.querySelector<HTMLElement>('[data-najimu-test]');
    expect(root?.style.position).toBe('fixed');
    expect(root?.style.pointerEvents).toBe('none');
    const parts = (): HTMLElement[] => all(root ?? document, ':scope > div');
    expect(parts().slice(0, 4).map(placeOf)).toEqual([
      at(96, 199, 306, 154),
      at(100, 200, 300, 150),
      at(108, 205, 286, 138),
      at(128, 215, 246, 118),
    ]);
    // Three frames, and the content filled
    expect(
      parts()
        .slice(0, 4)
        .map((p) => p.style.background === 'transparent'),
    ).toEqual([true, true, true, false]);
    // The label is below the margin
    expect(parts()[4]?.style.left).toBe('100px');
    expect(parts()[4]?.style.top).toBe('357px');

    // Without room below, it goes above
    el.getBoundingClientRect = () => new DOMRect(100, 200, 300, innerHeight - 200);
    globalThis.dispatchEvent(new Event('scroll'));
    expect(parts()[4]?.style.top).toBe('195px');
    // and neither off the left nor the right edge
    el.getBoundingClientRect = () => new DOMRect(-50, 200, 30, 10);
    globalThis.dispatchEvent(new Event('scroll'));
    expect(parts()[4]?.style.left).toBe('4px');

    // The page itself has no boxes
    under = document.body;
    move();
    expect(parts()).toHaveLength(0);
    under = el;
    move();
    expect(parts()).toHaveLength(5);
    under = document.documentElement;
    move();
    expect(parts()).toHaveLength(0);
    overlay.disable();
    expect(document.querySelector('[data-najimu-test]')).toBeNull();
  });

  test('it is drawn again only for another element, and never after it is off', async () => {
    const { createHoverOverlay } = await import('../src/page/index');
    let drawn = 0;
    const overlay = createHoverOverlay({
      name: 'najimuTest',
      label: () => 'x',
      onDraw: () => {
        drawn += 1;
      },
    });
    const el = target(new DOMRect(0, 0, 10, 10));
    document.elementFromPoint = () => el;
    overlay.enable();
    move();
    move();
    expect(drawn).toBe(1);
    overlay.disable();
    move();
    globalThis.dispatchEvent(new Event('scroll'));
    expect(drawn).toBe(1);
  });

  test('the element at a point: inside shadow roots, and not a ruler', async () => {
    const { elementAt } = await import('../src/page/index');
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const inner = document.createElement('b');
    shadow.append(inner);
    const ruler = document.createElement('div');
    ruler.dataset['najimuRuler'] = '';
    document.elementFromPoint = () => host;
    shadow.elementFromPoint = () => inner;
    expect(elementAt(1, 1)).toBe(inner);
    shadow.elementFromPoint = () => null; // on the host itself
    expect(elementAt(1, 1)).toBe(host);
    shadow.elementFromPoint = () => host;
    expect(elementAt(1, 1)).toBe(host);
    document.elementFromPoint = () => ruler;
    document.elementsFromPoint = () => [ruler, inner, host];
    expect(elementAt(1, 1)).toBeNull();
    expect(elementAt(1, 1, true)).toBe(inner);
  });
});
