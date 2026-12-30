/** Colors that only the browser can read: names, `var()`, `color-mix()`. Needs a page. */
import { parseColor } from './colorSpaces';

/** CSS takes them for any property, but they are no colors. */
const FOR_ALL = /^(?:inherit|initial|unset|revert\S*)$/iu;

export function isCssColor(text: string): boolean {
  const color = text.trim();
  return color !== '' && !FOR_ALL.test(color) && CSS.supports('color', color);
}

let canvas: CanvasRenderingContext2D | null | undefined;

/** What a canvas makes of a color, or the color it had before where it cannot read it. */
function painted(pen: CanvasRenderingContext2D, before: string, color: string): string {
  pen.fillStyle = before;
  pen.fillStyle = color;
  return pen.fillStyle;
}

/**
 * The code of a color that is the same on every page, also of one with a name. None for `var()` and
 * `currentColor`, which are another color in each place, and for `color-mix()`, which a canvas gives in
 * the color space of the mix.
 */
export function codeOfCss(text: string): string | undefined {
  const code = parseColor(text);
  if (code !== undefined) return code;
  if (/var\(|currentcolor/iu.test(text) || !isCssColor(text)) return undefined;
  canvas ??= document.createElement('canvas').getContext('2d');
  if (canvas === null) return undefined;
  const color = text.trim();
  const seen = painted(canvas, '#000000', color);
  return seen === painted(canvas, '#ffffff', color) ? parseColor(seen) : undefined;
}
