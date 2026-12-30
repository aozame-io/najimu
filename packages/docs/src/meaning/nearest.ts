/** Picks what is nearest to a question, one place of each page. */
export const pageOf = (id: string): string => id.replace(/#.*$/u, '');

/** For the open guide. Not more, or it would hide what only another guide has. */
const HERE = 1.15;
/** For the first page with the words themselves, half of it for the second, and so on. The model alone misses some of them. */
const WORDED = 0.1;

type Asked = {
  count: number;
  /** The pages below it come a little before the others. */
  here?: string | undefined;
  /** The pages that the words were found in, the best first. They come a little before the others too. */
  worded?: readonly string[];
};

/** `vectors` has one after the other, in the order of `rows`. */
export function nearest(
  asked: Float32Array,
  vectors: Int8Array,
  rows: readonly string[],
  { count, here, worded = [] }: Asked,
): string[] {
  const size = asked.length;
  const nearOf = (row: number): number =>
    asked.reduce((sum, value, i) => sum + value * (vectors[row * size + i] ?? 0), 0);
  const places = new Map(worded.map((page, place) => [page, 1 + WORDED / (place + 1)]));
  const ranked = rows
    .map((id, row) => ({
      id,
      near:
        nearOf(row) *
        (here !== undefined && id.startsWith(here) ? HERE : 1) *
        (places.get(pageOf(id)) ?? 1),
    }))
    .toSorted((a, b) => b.near - a.near);
  const pages = Map.groupBy(ranked, ({ id }) => pageOf(id));
  return [...pages.values()].slice(0, count).flatMap(([best]) => best?.id ?? []);
}
