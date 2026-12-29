/** Picks what is nearest to a question, one place of each page. */
const pageOf = (id: string): string => id.replace(/#.*$/u, '');

/** `vectors` has one after the other, in the order of `rows`. */
export function nearest(
  asked: Float32Array,
  vectors: Int8Array,
  rows: readonly string[],
  count: number,
): string[] {
  const size = asked.length;
  const ranked = rows
    .map((id, row) => ({
      id,
      near: asked.reduce((sum, value, i) => sum + value * (vectors[row * size + i] ?? 0), 0),
    }))
    .toSorted((a, b) => b.near - a.near);
  const pages = Map.groupBy(ranked, ({ id }) => pageOf(id));
  return [...pages.values()].slice(0, count).flatMap(([best]) => best?.id ?? []);
}
