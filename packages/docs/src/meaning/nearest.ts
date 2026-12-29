/** Picks what is nearest to a question, one place of each page. */
const pageOf = (id: string): string => id.replace(/#.*$/u, '');

/** For the open guide. Not more, or it would hide what only another guide has. */
const HERE = 1.15;

type Asked = {
  count: number;
  /** The pages below it come a little before the others. */
  here?: string | undefined;
};

/** `vectors` has one after the other, in the order of `rows`. */
export function nearest(
  asked: Float32Array,
  vectors: Int8Array,
  rows: readonly string[],
  { count, here }: Asked,
): string[] {
  const size = asked.length;
  const nearOf = (row: number): number =>
    asked.reduce((sum, value, i) => sum + value * (vectors[row * size + i] ?? 0), 0);
  const ranked = rows
    .map((id, row) => ({
      id,
      near: nearOf(row) * (here !== undefined && id.startsWith(here) ? HERE : 1),
    }))
    .toSorted((a, b) => b.near - a.near);
  const pages = Map.groupBy(ranked, ({ id }) => pageOf(id));
  return [...pages.values()].slice(0, count).flatMap(([best]) => best?.id ?? []);
}
