/**
 * The overlay of the tools that look at the element under the pointer (Measure, and Inspect of the
 * devtools addon): its margin (orange), border (yellow), padding (green) and content (blue) boxes,
 * like the browser's inspector, with a label next to them.
 */
import { canvasScale } from './scale';

const COLORS = {
  margin: 'rgb(246 178 107 / 55%)',
  border: 'rgb(255 229 153 / 65%)',
  padding: 'rgb(147 196 125 / 55%)',
  content: 'rgb(111 168 220 / 55%)',
};

export type Sides = { top: number; right: number; bottom: number; left: number };

function sides(
  cs: CSSStyleDeclaration,
  prefix: 'margin' | 'padding' | 'border',
  suffix = '',
): Sides {
  const read = (side: string): number =>
    Number.parseFloat(cs.getPropertyValue(`${prefix}-${side}${suffix}`)) || 0;
  return { top: read('top'), right: read('right'), bottom: read('bottom'), left: read('left') };
}

export const px = (n: number): string => `${Math.round(n * 100) / 100}`;

function box(color: string, width: Sides, fill = false): HTMLDivElement {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'absolute',
    boxSizing: 'border-box',
    borderStyle: 'solid',
    borderColor: color,
    borderWidth: `${width.top}px ${width.right}px ${width.bottom}px ${width.left}px`,
    background: fill ? color : 'transparent',
  });
  return el;
}

function place(el: HTMLElement, x: number, y: number, w: number, h: number): void {
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
}

export type BoxSides = { margin: Sides; border: Sides; padding: Sides };

/** How many milliseconds the label waits on each element, or `'off'` for none. */
export type LabelDelay = number | 'off';

export type HoverOverlayOptions = {
  /** The `data-*` attribute that marks the overlay, in camelCase. */
  name?: string;
  /** What the label says about an element. */
  label: (target: Element, boxes: BoxSides) => string | Node;
  /**
   * How many milliseconds the pointer or the focus is on an element before the label comes, or `'off'`
   * for none. The boxes come at once. Left out, the label does too.
   */
  labelDelay?: LabelDelay | undefined;
  /** How far the label stays from the edges of the window, in pixels: `RULER_SIZE + 4` beside the rulers. */
  inset?: number;
  /** Told on every drawing which element it is on. */
  onDraw?: (target: Element | null) => void;
};

/** `10` when all sides are equal, else `top right bottom left`. */
export const formatSides = (s: Sides): string =>
  s.top === s.right && s.right === s.bottom && s.bottom === s.left
    ? px(s.top)
    : `${px(s.top)} ${px(s.right)} ${px(s.bottom)} ${px(s.left)}`;

/** What Measure says: the size of an element, and each of its boxes. */
export function describeBoxes(target: Element, { margin, border, padding }: BoxSides): string {
  const r = target.getBoundingClientRect();
  return [
    `${target.tagName.toLowerCase()}  ${px(r.width)} × ${px(r.height)}`,
    `margin ${formatSides(margin)}  border ${formatSides(border)}  padding ${formatSides(padding)}`,
  ].join('\n');
}

type Overlay = { el: HTMLElement; draw: (target: Element | null, withLabel: boolean) => void };

function createOverlay(options: HoverOverlayOptions): Overlay {
  const el = document.createElement('div');
  el.dataset[options.name ?? 'najimuOverlay'] = '';
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483646',
    pointerEvents: 'none',
  });
  const label = document.createElement('div');
  Object.assign(label.style, {
    position: 'absolute',
    padding: '0.25em 0.5em',
    font: '12px/1.4 ui-monospace, Menlo, monospace',
    color: '#fff',
    whiteSpace: 'pre-wrap',
    maxWidth: 'calc(100vw - 32px)',
    boxSizing: 'border-box',
    background: 'rgb(29 35 48 / 95%)',
    borderRadius: '0.33em',
  });
  const draw: Overlay['draw'] = (target, withLabel) => {
    el.replaceChildren();
    options.onDraw?.(target);
    if (target === null) return;
    const cs = getComputedStyle(target);
    const r = target.getBoundingClientRect();
    const m = sides(cs, 'margin');
    const b = sides(cs, 'border', '-width');
    const p = sides(cs, 'padding');
    const margin = box(COLORS.margin, m);
    place(
      margin,
      r.left - m.left,
      r.top - m.top,
      r.width + m.left + m.right,
      r.height + m.top + m.bottom,
    );
    const border = box(COLORS.border, b);
    place(border, r.left, r.top, r.width, r.height);
    const padding = box(COLORS.padding, p);
    place(
      padding,
      r.left + b.left,
      r.top + b.top,
      r.width - b.left - b.right,
      r.height - b.top - b.bottom,
    );
    const content = box(COLORS.content, { top: 0, right: 0, bottom: 0, left: 0 }, true);
    place(
      content,
      r.left + b.left + p.left,
      r.top + b.top + p.top,
      Math.max(0, r.width - b.left - b.right - p.left - p.right),
      Math.max(0, r.height - b.top - b.bottom - p.top - p.bottom),
    );
    el.append(margin, border, padding, content);
    if (!withLabel) return;
    label.style.fontSize = `${String(12 / canvasScale())}px`; // readable in a small canvas
    label.replaceChildren(options.label(target, { margin: m, border: b, padding: p }));
    el.append(label);
    const { offsetWidth: width, offsetHeight: height } = label;
    const below = r.bottom + m.bottom + 4;
    const inset = (options.inset ?? 4) / canvasScale();
    const left = Math.max(inset, Math.min(r.left, innerWidth - width - 4));
    const top = below + height < innerHeight ? below : Math.max(inset, r.top - m.top - height - 4);
    Object.assign(label.style, { left: `${left}px`, top: `${top}px` });
  };
  return { el, draw };
}

/** Buttons of the app that turn the tools on: an element with this, and all in it. */
export const TOOLS = '[data-najimu-tools]';
const isOurs = (el: Element): boolean => el.closest(`[data-najimu-ruler], ${TOOLS}`) !== null;

/**
 * The element at a point, also inside open shadow roots. The rulers and the buttons of the tools are
 * not part of what is looked at: there is nothing at a point that they cover, or what is below them
 * with `through`.
 */
export function elementAt(x: number, y: number, through = false): Element | null {
  let found = document.elementFromPoint(x, y);
  if (found !== null && isOurs(found))
    found = through ? (document.elementsFromPoint(x, y).find((el) => !isOurs(el)) ?? null) : null;
  // oxlint-disable-next-line no-restricted-syntax -- goes into shadow tree in shadow tree
  while (found?.shadowRoot) {
    const inner = found.shadowRoot.elementFromPoint(x, y);
    if (inner === null || inner === found) break;
    found = inner;
  }
  return found;
}

export type HoverOverlay = {
  enable: () => void;
  disable: () => void;
  /** Hides the boxes while something else is shown in their place. */
  setPaused: (paused: boolean) => void;
  /** Changes `labelDelay`, also while the overlay is on. */
  setLabelDelay: (delay: LabelDelay) => void;
};

/** Draws the overlay on the element under the pointer, or the one the Tab key went to, while enabled. */
export function createHoverOverlay(options: HoverOverlayOptions): HoverOverlay {
  let overlay: Overlay | undefined;
  let last: Element | null = null;
  let paused = false;
  let delay = options.labelDelay ?? 0;
  let hasWaited = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const redraw = (): void => overlay?.draw(paused ? null : last, hasWaited);
  /** Draws the boxes at once, and the label when it is time for it. */
  const drawAnew = (): void => {
    clearTimeout(timer);
    hasWaited = delay !== 'off' && delay <= 0;
    redraw();
    if (hasWaited || delay === 'off' || last === null) return;
    timer = setTimeout(() => {
      hasWaited = true;
      redraw();
    }, delay);
  };
  const onMove = (e: PointerEvent): void => {
    const target = elementAt(e.clientX, e.clientY);
    if (target === last || overlay === undefined) return;
    last = target === document.documentElement || target === document.body ? null : target;
    drawAnew();
  };
  const onLeave = (): void => {
    last = null;
    drawAnew();
  };
  const onFocus = (e: FocusEvent): void => {
    const [target] = e.composedPath();
    if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
    if (e.target instanceof Element && isOurs(e.target)) return;
    const draw = target === last ? redraw : drawAnew;
    last = target;
    draw();
  };
  return {
    setPaused(next): void {
      paused = next;
      redraw();
    },
    setLabelDelay(next): void {
      if (next === delay) return;
      delay = next;
      drawAnew();
    },
    enable(): void {
      if (overlay !== undefined) return;
      overlay = createOverlay(options);
      document.body.append(overlay.el);
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerleave', onLeave);
      document.addEventListener('focusin', onFocus);
      globalThis.addEventListener('scroll', redraw, true);
    },
    disable(): void {
      clearTimeout(timer);
      overlay?.el.remove();
      overlay = undefined;
      last = null;
      paused = false;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('focusin', onFocus);
      globalThis.removeEventListener('scroll', redraw, true);
    },
  };
}
