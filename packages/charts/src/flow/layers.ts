/** Places the things of a graph in layers from left to right, for the Sankey chart and the service map. */

/** From one node to another, by their places in the list of nodes. */
export type LayerLink = { from: number; to: number };

/**
 * The layer of each node: one more than the last of those that lead to it. A link that leads back is
 * no reason to go further right. `backs` are those, by their places in `links`.
 */
export function layersOf(
  count: number,
  links: readonly LayerLink[],
): { layers: number[]; backs: ReadonlySet<number> } {
  const layers = Array.from({ length: count }, () => 0);
  const waits = Array.from({ length: count }, () => 0);
  const outs = Array.from({ length: count }, (): number[] => []);
  const backs = new Set<number>();
  const isDone = Array.from({ length: count }, () => false);
  links.forEach(({ from, to }, at) => {
    if (from === to) backs.add(at);
    else {
      waits[to] = (waits[to] ?? 0) + 1;
      outs[from]?.push(at);
    }
  });
  const ready = waits.flatMap((many, node) => (many === 0 ? [node] : []));
  const reached = new Set<number>();
  // oxlint-disable-next-line no-restricted-syntax -- what comes next is only known after the one before
  for (let done = 0; done < count; done += 1) {
    // With a circle, nothing may be ready: the first that was reached starts it
    const node =
      ready.shift() ?? [...reached].find((at) => isDone[at] !== true) ?? isDone.indexOf(false);
    isDone[node] = true;
    reached.delete(node);
    outs[node]?.forEach((at) => {
      const to = links[at]?.to ?? 0;
      if (isDone[to] === true) {
        backs.add(at);
        return;
      }
      layers[to] = Math.max(layers[to] ?? 0, (layers[node] ?? 0) + 1);
      waits[to] = (waits[to] ?? 0) - 1;
      if (waits[to] === 0) ready.push(to);
      reached.add(to);
    });
  }
  return { layers, backs };
}

/** How often the order of the layers is gone through, to the right and back. */
const PASSES = 4;

/**
 * The nodes of each layer from top to bottom, each near the middle of those it is linked with, so
 * that few links cross.
 */
export function orderedLayers(layers: readonly number[], links: readonly LayerLink[]): number[][] {
  const many = layers.reduce((most, layer) => Math.max(most, layer + 1), 0);
  const rows = Array.from({ length: many }, (): number[] => []);
  layers.forEach((layer, node) => {
    rows[layer]?.push(node);
  });
  const near = layers.map((): number[] => []);
  links.forEach(({ from, to }) => {
    if (from === to) return;
    near[from]?.push(to);
    near[to]?.push(from);
  });
  const places = layers.map(() => 0);
  const settle = (row: readonly number[]): void =>
    row.forEach((node, at) => {
      places[node] = (at + 0.5) / row.length;
    });
  rows.forEach(settle);
  const sortBy = (row: number[], isBefore: (layer: number, own: number) => boolean): void => {
    const wanted = new Map(
      row.map((node) => {
        const own = layers[node] ?? 0;
        const others = (near[node] ?? []).filter((other) => isBefore(layers[other] ?? 0, own));
        const sum = others.reduce((total, other) => total + (places[other] ?? 0), 0);
        return [node, others.length === 0 ? (places[node] ?? 0) : sum / others.length];
      }),
    );
    row.sort((a, b) => (wanted.get(a) ?? 0) - (wanted.get(b) ?? 0));
    settle(row);
  };
  Array.from({ length: PASSES }).forEach(() => {
    rows.forEach((row) => sortBy(row, (other, own) => other < own));
    rows.toReversed().forEach((row) => sortBy(row, (other, own) => other > own));
  });
  return rows;
}
