/** The `d` of an SVG path through points, where a missing point ends one stroke and starts another. */
export type Point = { x: number; y: number };

const at = ({ x, y }: Point): string => `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;

/** The points between the gaps, each run on its own. */
export function runsOf(points: readonly (Point | null)[]): Point[][] {
  const gaps = points.flatMap((point, index) => (point === null ? [index] : []));
  return [-1, ...gaps]
    .map((gap, index) => points.slice(gap + 1, gaps[index]).filter((point) => point !== null))
    .filter((run) => run.length > 0);
}

/** The lines: `M0 1L2 3` for each run. A run of one point draws nothing; it gets a dot instead. */
export const linesOf = (points: readonly (Point | null)[]): string =>
  runsOf(points)
    .map((run) => `M${run.map(at).join('L')}`)
    .join('');

/** The shapes between the lines and the height `floor`. */
export const areasOf = (points: readonly (Point | null)[], floor: number): string =>
  runsOf(points)
    .filter((run) => run.length > 1)
    .map((run) => {
      const [first, last] = [run[0], run.at(-1)];
      if (first === undefined || last === undefined) return '';
      return `M${at({ x: first.x, y: floor })}L${run.map(at).join('L')}L${at({ x: last.x, y: floor })}Z`;
    })
    .join('');
