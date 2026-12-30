/** Where the tiles of a call go. Plain numbers, so that it can be tried without a page. */

/** A picture may be cut to these shapes: from a bit taller than wide to that of most cameras. */
const TALLEST = 4 / 5;
const WIDEST = 16 / 9;

/** How much of a picture shows in a tile of this size: its area, without what is only filled. */
function seenIn(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 0;
  const shape = Math.min(WIDEST, Math.max(TALLEST, width / height));
  const wide = Math.min(width, height * shape);
  return (wide * wide) / shape;
}

/** In how many columns `count` tiles are the largest in a box. Without a size, as before it is on the page, about a square. */
export function columnsFor(count: number, width: number, height: number, gap = 0): number {
  if (count <= 1) return 1;
  if (width <= 0 || height <= 0) return Math.ceil(Math.sqrt(count));
  const sizes = Array.from({ length: count }, (_, at) => {
    const columns = at + 1;
    const rows = Math.ceil(count / columns);
    return seenIn((width - gap * (columns - 1)) / columns, (height - gap * (rows - 1)) / rows);
  });
  return sizes.indexOf(Math.max(...sizes)) + 1;
}
