/**
 * What a component keeps in the browser for the next visit, under a name that the app gives: many apps
 * may share one address, and a page may have the component twice. Where nothing can be kept, such as in
 * a sandboxed frame, everything works, only without the memory.
 */
const keyOf = (name: string, part: string): string => `najimu:${part}:${name}`;

/** What was kept, or undefined. Anybody can write there, so look at what you get. */
export function recall(name: string | undefined, part: string): unknown {
  if (name === undefined) return undefined;
  try {
    const text = localStorage.getItem(keyOf(name, part));
    const value: unknown = text === null ? undefined : JSON.parse(text);
    return value;
  } catch {
    return undefined;
  }
}

export function remember(name: string | undefined, part: string, value: unknown): void {
  if (name === undefined) return;
  try {
    localStorage.setItem(keyOf(name, part), JSON.stringify(value));
  } catch {
    // It still counts on this page
  }
}
