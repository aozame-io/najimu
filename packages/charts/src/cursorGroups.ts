/** The time under the pointer, shared by the charts with the same `group`. */
type Hear = (time: number | null) => void;

const groups = new Map<string, Set<Hear>>();

/** Adds a chart to the group. The answer takes it out again. */
export function joinGroup(name: string, hear: Hear): () => void {
  const members = groups.get(name) ?? new Set();
  groups.set(name, members.add(hear));
  return () => {
    members.delete(hear);
    if (members.size === 0 && groups.get(name) === members) groups.delete(name);
  };
}

/** Tells the others of the group. `from` is the chart that says it. */
export function tellGroup(name: string, from: Hear, time: number | null): void {
  groups.get(name)?.forEach((hear) => {
    if (hear !== from) hear(time);
  });
}
