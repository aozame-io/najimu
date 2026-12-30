/** Where the frames of a flame graph are: below the one that called them, each as wide as its share. */
import { partOf } from '../shared/data';

export type FlameFrame = {
  /** Its name, such as that of the function. */
  label: string;
  /** All that was spent in it, with what it called. */
  value: number;
  /** What it called. */
  children?: readonly FlameFrame[];
};

export type FlamePlace = {
  /** The way to it from the root, by places among the children: `0.2.1`. */
  id: string;
  frame: FlameFrame;
  depth: number;
  /** In percent of the width. */
  left: number;
  width: number;
  /** Its place among those of the same parent, and how many those are. */
  at: number;
  of: number;
  /** What was spent in it alone. */
  own: number;
};

/** Narrower than this, in percent, a frame is not to be seen, and only makes the page heavy. */
const LEAST = 0.1;

/** What the frames of a parent take together: with wrong numbers more than the parent itself. */
const sumOf = (frames: readonly FlameFrame[]): number =>
  frames.reduce((all, { value }) => all + partOf(value), 0);

/** The frame at the end of a way, or `undefined`. */
export function frameAt(root: FlameFrame, id: string): FlameFrame | undefined {
  return id
    .split('.')
    .slice(1)
    .reduce<FlameFrame | undefined>((frame, at) => frame?.children?.[Number(at)], root);
}

/** The frames to be seen when the one with the id `zoom` is as wide as the chart. Those above it are too. */
export function flameOf(root: FlameFrame, zoom = '0'): FlamePlace[] {
  const places: FlamePlace[] = [];
  const put = (place: Omit<FlamePlace, 'own'>): void => {
    const { id, frame, depth, left, width } = place;
    const children = frame.children ?? [];
    const taken = sumOf(children);
    places.push({ ...place, own: Math.max(0, partOf(frame.value) - taken) });
    const isAbove = zoom.startsWith(`${id}.`);
    const all = Math.max(taken, partOf(frame.value));
    let start = left;
    children.forEach((child, at) => {
      const childId = `${id}.${at}`;
      const next = { id: childId, frame: child, depth: depth + 1, at, of: children.length };
      if (isAbove) {
        if (zoom === childId || zoom.startsWith(`${childId}.`))
          put({ ...next, left: 0, width: 100 });
        return;
      }
      const share = all === 0 ? 0 : (partOf(child.value) / all) * width;
      if (share >= LEAST) put({ ...next, left: start, width: share });
      start += share;
    });
  };
  put({ id: '0', frame: root, depth: 0, left: 0, width: 100, at: 0, of: 1 });
  return places;
}

/** One of three shades for a name, so that neighbors are told apart. The same name has always the same. */
export function shadeOf(name: string): number {
  let sum = 7;
  // oxlint-disable-next-line no-restricted-syntax -- over the units of the text, which need not be whole characters here
  for (let at = 0; at < name.length; at += 1) sum = (sum * 31 + (name.codePointAt(at) ?? 0)) % 997;
  return (sum % 3) + 1;
}
