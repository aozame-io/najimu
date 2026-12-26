/** Where the parts of a treemap are: as near to squares as can be, the largest first. */
export type Box = { left: number; top: number; width: number; height: number };

const short = (value: number): number => Number(value.toFixed(3));

const sumOf = (areas: readonly number[]): number => areas.reduce((all, area) => all + area, 0);

/** How far from a square the worst of these is, in a strip `side` long. */
function worstOf(areas: readonly number[], side: number): number {
  const sum = sumOf(areas);
  const depth = sum / side;
  return areas.reduce((worst, area) => {
    const length = area / depth;
    return Math.max(worst, length / depth, depth / length);
  }, 0);
}

/** The boxes of one strip, at the left or the top of what is free. */
const stripOf = (strip: readonly number[], depth: number, free: Box, isUpright: boolean): Box[] =>
  strip.map((area, index) => {
    const before = sumOf(strip.slice(0, index)) / depth;
    const length = area / depth;
    return isUpright
      ? { left: free.left, top: free.top + before, width: depth, height: length }
      : { left: free.left + before, top: free.top, width: length, height: depth };
  });

/**
 * A box in percent for each of the `sizes`, which go from large to small and are above zero. `ratio` is
 * how much wider than high the whole is.
 */
export function squarify(sizes: readonly number[], ratio: number): Box[] {
  const sum = sumOf(sizes);
  const whole = { width: 100 * ratio, height: 100 };
  const areas = sizes.map((size) => (size / sum) * whole.width * whole.height);
  const boxes: Box[] = [];
  let free: Box = { left: 0, top: 0, ...whole };
  let at = 0;
  // oxlint-disable-next-line no-restricted-syntax -- 残りの場所に、帯を 1 本ずつ詰めていく
  while (at < areas.length) {
    const side = Math.min(free.width, free.height);
    let count = 1;
    // oxlint-disable-next-line no-restricted-syntax -- 足すほど正方形に近づくあいだ、同じ帯に足す
    while (
      at + count < areas.length &&
      worstOf(areas.slice(at, at + count + 1), side) <= worstOf(areas.slice(at, at + count), side)
    )
      count += 1;
    const strip = areas.slice(at, at + count);
    const depth = sumOf(strip) / side;
    const isUpright = free.width >= free.height;
    boxes.push(...stripOf(strip, depth, free, isUpright));
    free = isUpright
      ? { ...free, left: free.left + depth, width: free.width - depth }
      : { ...free, top: free.top + depth, height: free.height - depth };
    at += count;
  }
  return boxes.map(({ left, top, width, height }) => ({
    left: short(left / ratio),
    top: short(top),
    width: short(width / ratio),
    height: short(height),
  }));
}
