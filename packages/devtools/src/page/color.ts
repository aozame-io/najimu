/** Writes a color the ways style sheets do, and reads how well two of them contrast. */
import { contrastRatio, over, type Rgba } from './contrast';

const round = (n: number, digits: number): string => String(Number(n.toFixed(digits)));

const linear = (byte: number): number => {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** https://bottosson.github.io/posts/oklab/ (public domain), then lightness, chroma and hue. */
function oklch([red, green, blue]: Rgba): { l: number; c: number; h: number } {
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short;
  const x = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
  const y = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
  const c = Math.hypot(x, y);
  // A gray has no hue: what is left there is rounding
  if (c < 0.0005) return { l, c: 0, h: 0 };
  return { l, c, h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

const hexByte = (n: number): string => Math.round(n).toString(16).padStart(2, '0');

export const FORMATS = ['HEX', 'RGB', 'OKLCH'] as const;

export function formatColor(color: Rgba, format: (typeof FORMATS)[number]): string {
  const [r, g, b, a] = color;
  if (format === 'HEX') return `#${[r, g, b, ...(a < 1 ? [a * 255] : [])].map(hexByte).join('')}`;
  const alpha = a < 1 ? ` / ${round(a, 2)}` : '';
  if (format === 'RGB') return `rgb(${String(r)} ${String(g)} ${String(b)}${alpha})`;
  const { l, c, h } = oklch(color);
  return `oklch(${round(l * 100, 1)}% ${round(c, 4)} ${round(h, 1)}${alpha})`;
}

/** Whether two colors are written the same as HEX. */
export const sameColor = (a: Rgba, b: Rgba): boolean =>
  formatColor(a, 'HEX') === formatColor(b, 'HEX');

export type ContrastReading = {
  /** With two digits, rounded down, so that 4.49 does not read as a passing 4.5. */
  ratio: string;
  /** What it is enough for. `AA large` is large text and the parts of a control. */
  passes: 'AAA' | 'AA' | 'AA large' | undefined;
};

/** How well a color is read on another. WCAG 2.2 asks for 4.5 (AAA: 7), and for 3 where it is large. */
export function contrastWith(color: Rgba, background: Rgba): ContrastReading {
  const behind = over(background, [255, 255, 255, 1]);
  const ratio = contrastRatio(over(color, behind), behind);
  return {
    ratio: (Math.floor(ratio * 100) / 100).toFixed(2),
    passes: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : undefined,
  };
}
