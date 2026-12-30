/** How large a picture may be. */

/** The file format holds no more on a side: Chrome leaves out the rest without a word. */
const MOST_WEBP = 16_383;
/** What Chrome draws on a side, and what every browser does. */
const LONG_SIDE = 65_535;
const SAFE_SIDE = 32_767;

/** Whether this browser draws a canvas as long as Chrome does. One that is too long comes out empty. */
function drawsLong(): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = LONG_SIDE;
  try {
    canvas.getContext('2d')?.fillRect(0, LONG_SIDE - 1, 1, 1);
    return canvas.toDataURL() !== 'data:,';
  } catch {
    return false;
  }
}

const mostSide = (format: 'png' | 'webp', side: number): number => {
  if (format === 'webp') return MOST_WEBP;
  return side > SAFE_SIDE && drawsLong() ? LONG_SIDE : SAFE_SIDE;
};

type Asked = {
  format: 'png' | 'webp';
  width: number;
  height: number;
  scale: number;
  maxPixels: number;
};

/** The scale that was asked for, or less where the picture would have more pixels than it may. */
export function scaleOf({ format, width, height, scale, maxPixels }: Asked): number {
  const wanted = Math.min(scale, Math.sqrt(maxPixels / (width * height)));
  const side = Math.max(width, height);
  return Math.min(wanted, mostSide(format, side * wanted) / side);
}
