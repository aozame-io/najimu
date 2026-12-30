/** What the parts of a color have in common. */
import { parseColor } from '../shared/colorSpaces';

/** An element, and how it goes on to another color without `onChange`. */
export type Part<El extends HTMLElement = HTMLElement> = {
  el: El;
  show: (value: string | undefined) => void;
};

const parts = new WeakMap<HTMLElement, Part['show']>();
export function kept({ el, show }: Part): HTMLElement {
  parts.set(el, show);
  return el;
}

/**
 * Shows another color in a `colorField`, `colorInput` or `colorSwatches` that is on the page, or none.
 * `onChange` is not called.
 */
export function setColor(el: HTMLElement, value: string | undefined): void {
  parts.get(el)?.(value);
}

/** What a color is known by: its code, or the text as it is where that is no color we can read. */
export const codeOf = (value: string | undefined): string | undefined =>
  value === undefined ? undefined : (parseColor(value) ?? value);

export type Change = {
  /** `#5b5bd6`, or `#5b5bd680` where the last two digits say how much shows. Left out, none is chosen yet. */
  value?: string | undefined;
  /** Gets the code of the color, whichever way it was typed. With `format: 'css'`, the text as it was typed. */
  onChange: (value: string) => void;
};
