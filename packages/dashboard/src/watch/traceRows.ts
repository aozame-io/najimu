/** Puts the spans of a trace below the one that they belong to, with their places in time. */

export type TraceSpan = {
  /** Tells the spans apart. */
  id: string;
  /** The `id` of the one that it is a part of. One that is not there is as good as none. */
  parent?: string | null;
  /** What was done: `SELECT orders`. */
  name: string;
  /** Who did it: `database`. Those of one service have the same color. */
  service?: string;
  /** When it began, in milliseconds: from the start of the trace, or from any other moment that is the same for all. */
  start: number;
  /** How long it took, in milliseconds. */
  duration: number;
  /** It failed: `true`, or a few words why. */
  error?: boolean | string;
};

export type TraceRow = {
  span: TraceSpan;
  depth: number;
  /** Its place among those of the same parent, and how many those are. */
  at: number;
  of: number;
  hasParts: boolean;
  parent: string | undefined;
  /** In percent of the whole time. */
  left: number;
  width: number;
};

export type TraceTimes = { start: number; length: number };

export function traceTimes(spans: readonly TraceSpan[]): TraceTimes {
  const start = spans.reduce((least, span) => Math.min(least, span.start), Infinity);
  const end = spans.reduce((most, span) => Math.max(most, span.start + span.duration), -Infinity);
  return spans.length === 0 ? { start: 0, length: 0 } : { start, length: Math.max(0, end - start) };
}

/** All rows but those in a span that is `closed`, each part in the order it began. */
export function traceRows(
  spans: readonly TraceSpan[],
  { start, length }: TraceTimes,
  closed: ReadonlySet<string>,
): TraceRow[] {
  const known = new Set(spans.map(({ id }) => id));
  const parts = new Map<string | undefined, TraceSpan[]>();
  spans.forEach((span) => {
    const { parent } = span;
    const key = typeof parent === 'string' && known.has(parent) ? parent : undefined;
    const others = parts.get(key);
    if (others === undefined) parts.set(key, [span]);
    else others.push(span);
  });
  const rows: TraceRow[] = [];
  const share = (time: number): number => (length === 0 ? 0 : (time / length) * 100);
  const put = (id: string | undefined, depth: number): void =>
    (parts.get(id) ?? [])
      .toSorted((a, b) => a.start - b.start)
      .forEach((span, at, all) => {
        const hasParts = parts.has(span.id);
        rows.push({
          span,
          depth,
          at,
          of: all.length,
          hasParts,
          parent: id,
          left: share(span.start - start),
          width: length === 0 ? 100 : share(span.duration),
        });
        if (hasParts && !closed.has(span.id)) put(span.id, depth + 1);
      });
  put(undefined, 0);
  return rows;
}

/** From 0 to the end: a round number of milliseconds apart, at most five of them. */
export function traceTicks(length: number): number[] {
  if (length <= 0) return [0];
  const raw = length / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((times) => times * power >= raw) ?? 10) * power;
  return Array.from({ length: Math.floor(length / step) + 1 }, (_, at) => at * step);
}
