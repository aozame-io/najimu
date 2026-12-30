/** Where the nodes and the flows of a Sankey chart are, in percent of the plot. */
import { partOf } from '../shared/data';
import { layersOf, orderedLayers } from './layers';

export type Flow = { from: string; to: string; value: number };

export type SankeyNodePlace = {
  label: string;
  /** What goes through it: the larger of what comes and what goes. */
  value: number;
  layer: number;
  left: number;
  top: number;
  height: number;
};

export type SankeyFlowPlace = {
  flow: Flow;
  from: SankeyNodePlace;
  to: SankeyNodePlace;
  /** Its upper edge at the one that it comes from. */
  start: number;
  /** Its upper edge at the one that it goes to. */
  end: number;
  height: number;
};

const sum = (values: readonly number[]): number => values.reduce((all, value) => all + value, 0);

/** `gap` is the space between two nodes, in percent of the height. */
export function sankeyOf(
  given: readonly Flow[],
  gap: number,
): { nodes: SankeyNodePlace[]; flows: SankeyFlowPlace[]; layers: number } {
  const flows = given.filter(({ value }) => partOf(value) > 0);
  const names = [...new Set(flows.flatMap(({ from, to }) => [from, to]))];
  const index = new Map(names.map((name, at) => [name, at]));
  const links = flows.map(({ from, to }) => ({
    from: index.get(from) ?? 0,
    to: index.get(to) ?? 0,
  }));
  const { layers, backs } = layersOf(names.length, links);
  const back = flows[[...backs][0] ?? -1];
  if (back !== undefined)
    throw new TypeError(
      `Sankey: "${back.from}" to "${back.to}" leads back to where it came from. A flow only goes on.`,
    );
  const values = names.map((name) =>
    Math.max(
      sum(flows.filter(({ from }) => from === name).map(({ value }) => value)),
      sum(flows.filter(({ to }) => to === name).map(({ value }) => value)),
    ),
  );
  const rows = orderedLayers(layers, links);
  const most = rows.reduce((longest, row) => Math.max(longest, row.length), 1);
  // With very many nodes the space between them gives way, and half of the height stays for the flows
  const space = most === 1 ? 0 : Math.min(gap, 50 / (most - 1));
  const scale = rows.reduce(
    (least, row) =>
      Math.min(least, (100 - space * (row.length - 1)) / sum(row.map((node) => values[node] ?? 0))),
    Infinity,
  );
  const nodes = names.map((label, at): SankeyNodePlace => {
    const layer = layers[at] ?? 0;
    const value = values[at] ?? 0;
    const left = rows.length < 2 ? 0 : (layer / (rows.length - 1)) * 100;
    return { label, value, layer, left, top: 0, height: value * scale };
  });
  rows.forEach((row) => {
    const taken = sum(row.map((node) => nodes[node]?.height ?? 0)) + space * (row.length - 1);
    row.reduce(
      (top, at) => {
        const node = nodes[at];
        if (node === undefined) return top;
        node.top = top;
        return top + node.height + space;
      },
      (100 - taken) / 2,
    );
  });
  return { nodes, flows: flowsOf(flows, links, nodes, scale), layers: rows.length };
}

/** The flows of a node are beside each other in the order of where they lead, so that they do not cross there. */
function flowsOf(
  flows: readonly Flow[],
  links: readonly { from: number; to: number }[],
  nodes: readonly SankeyNodePlace[],
  scale: number,
): SankeyFlowPlace[] {
  const places = flows.flatMap((flow, at): SankeyFlowPlace[] => {
    const from = nodes[links[at]?.from ?? -1];
    const to = nodes[links[at]?.to ?? -1];
    if (from === undefined || to === undefined) return [];
    return [{ flow, from, to, start: 0, end: 0, height: flow.value * scale }];
  });
  nodes.forEach((node) => {
    places
      .filter(({ from }) => from === node)
      .toSorted((a, b) => a.to.top - b.to.top)
      .reduce((top, place) => {
        place.start = top;
        return top + place.height;
      }, node.top);
    places
      .filter(({ to }) => to === node)
      .toSorted((a, b) => a.from.top - b.from.top)
      .reduce((top, place) => {
        place.end = top;
        return top + place.height;
      }, node.top);
  });
  return places;
}
