import { createHoverOverlay, describeBoxes } from './overlay';
import { createRulers } from './rulers';
import { RULER_SIZE } from './rulerSize';
import type { PageToolOptions } from './say';

/**
 * Measures the page: the margin, border, padding and size of the element under the pointer, rulers
 * with guide lines, distances by dragging, and gaps between two elements while Alt is held. Returns
 * what ends it.
 */
export function measurePage({ words }: PageToolOptions = {}): () => void {
  const boxes = createHoverOverlay({
    name: 'najimuMeasure',
    label: describeBoxes,
    inset: RULER_SIZE + 4,
    onDraw: (target) => rulers.shade(target),
  });
  const rulers = createRulers({ words, onPause: boxes.setPaused });
  boxes.enable();
  rulers.enable();
  return () => {
    boxes.disable();
    rulers.disable();
  };
}
