/** The parts of `@najimu/devtools/page` for a tool of one's own, one at a time (happy-dom). */
import { describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { allOver, click, giveDropper, oneOver, pointAt, RED, setupPage, target } from './pageStage';

setupDom();
setupPage();
const page = await import('../src/page/index');

describe('the tools one at a time', () => {
  test('the inspector goes on and off again, in the words it was given', () => {
    const el = target();
    const inspector = page.createInspector({ words: { Contrast: 'コントラスト' } });
    [1, 2].forEach(() => {
      inspector.enable();
      pointAt(el);
      expect(oneOver('[data-najimu-inspect]').textContent).toContain('p');
      inspector.disable();
      expect(allOver('[data-najimu-inspect]')).toHaveLength(0);
    });
    el.remove();
  });

  test('the label can wait on each element, or stay away, while the boxes come at once', async () => {
    const [el, other] = [target(), target()];
    const overlay = page.createHoverOverlay({ label: () => 'mine', labelDelay: 40 });
    const shown = (): [boxes: boolean, label: string] => {
      const root = oneOver('[data-najimu-overlay]');
      return [root.childElementCount >= 4, root.textContent];
    };
    overlay.enable();
    pointAt(el);
    expect(shown()).toEqual([true, '']);
    await flush(60);
    expect(shown()).toEqual([true, 'mine']);
    // The page scrolls below the pointer: it has waited for this one already
    globalThis.dispatchEvent(new Event('scroll'));
    expect(shown()).toEqual([true, 'mine']);
    pointAt(other);
    expect(shown()).toEqual([true, '']);
    overlay.setLabelDelay('off');
    await flush(60);
    expect(shown()).toEqual([true, '']);
    overlay.setLabelDelay(0);
    expect(shown()).toEqual([true, 'mine']);
    pointAt(el);
    expect(shown()).toEqual([true, 'mine']);
    overlay.setLabelDelay(40);
    expect(shown()).toEqual([true, '']);
    overlay.disable();
    await flush(60);
    expect(allOver('[data-najimu-overlay]')).toHaveLength(0);
    [el, other].forEach((each) => each.remove());
  });

  test('the inspector takes the same wait, and nothing is told of an element that was left', async () => {
    const el = target();
    const inspector = page.createInspector({ labelDelay: 40 });
    inspector.enable();
    pointAt(el);
    document.dispatchEvent(new PointerEvent('pointerleave'));
    await flush(60);
    expect(oneOver('[data-najimu-inspect]').childElementCount).toBe(0);
    pointAt(el);
    inspector.setLabelDelay('off');
    expect(oneOver('[data-najimu-inspect]').textContent).toBe('');
    inspector.setLabelDelay(0);
    expect(oneOver('[data-najimu-inspect]').textContent).toContain('font');
    inspector.disable();
    el.remove();
  });

  test('the rulers work alone, and tell when the boxes would be in the way', () => {
    const onPause = mock<(paused: boolean) => void>();
    const el = target();
    const rulers = page.createRulers({ onPause, words: { 'Remove all guides': 'すべて消す' } });
    rulers.enable();
    const root = oneOver('[data-najimu-ruler]').shadowRoot;
    expect(root?.querySelector('.corner')?.ariaLabel).toBe('すべて消す');
    document.elementFromPoint = () => el;
    document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, altKey: true }));
    expect(onPause).toHaveBeenLastCalledWith(true);
    rulers.disable();
    expect(onPause).toHaveBeenLastCalledWith(false);
    expect(allOver('[data-najimu-ruler]')).toHaveLength(0);
    el.remove();
  });

  test('an overlay of one’s own says what it is told to', () => {
    const el = target();
    const overlay = page.createHoverOverlay({ label: () => 'mine' });
    overlay.enable();
    pointAt(el);
    expect(oneOver('[data-najimu-overlay]').textContent).toBe('mine');
    overlay.disable();
    el.remove();
  });

  test('`pickPixel` tells a browser without an eyedropper from a user who gave up', async () => {
    expect(await page.pickPixel()).toBe('unsupported');
    giveDropper(undefined);
    expect(await page.pickPixel()).toBe('none');
    giveDropper(RED);
    expect(await page.pickPixel()).toEqual([255, 0, 0, 1]);
  });

  test('`pointAtColor` reads an element also where there is an eyedropper, and can be called off', async () => {
    giveDropper('#00ff00');
    const el = target();
    const pointing = page.pointAtColor();
    pointAt(el);
    click(el);
    const picked = await pointing;
    expect([picked?.hex, picked?.element === el]).toEqual([RED, true]);
    const stopping = new AbortController();
    const left = page.pointAtColor({ signal: stopping.signal });
    stopping.abort();
    expect(await left).toBeUndefined();
    expect(await page.pointAtColor({ signal: stopping.signal })).toBeUndefined();
    expect(allOver('[data-najimu-color-picker]')).toHaveLength(0);
    el.remove();
  });

  test('contrast, as WCAG counts it', () => {
    const [black, white] = [[0, 0, 0, 1] as const, [255, 255, 255, 1] as const].map(
      ([r, g, b, a]): [number, number, number, number] => [r, g, b, a],
    );
    if (black === undefined || white === undefined) throw new Error('no colors');
    expect(page.contrastWith(black, white)).toEqual({ ratio: '21.00', passes: 'AAA' });
    // 4.478, which does not pass
    expect(page.contrastWith([119, 119, 119, 1], white)).toEqual({
      ratio: '4.47',
      passes: 'AA large',
    });
    expect(page.contrastWith(white, white).passes).toBeUndefined();
    expect([page.sameColor(black, black), page.sameColor(black, white)]).toEqual([true, false]);
  });

  test('each vision has a filter, and the page can hold those that need one', () => {
    const pointedTo = Object.values(page.VISION).flatMap(
      (filter) => /url\("#(?<id>[^"]+)"\)/u.exec(filter)?.[1] ?? [],
    );
    expect(pointedTo).toHaveLength(6);
    pointedTo.forEach((id) => {
      expect(page.VISION_FILTER_DEFS).toContain(`<filter id="${id}">`);
    });
  });
});
