/** Nothing has a place or a size in these documents, so there is nothing for most of these to do. */
const nothing = (): void => undefined;

/** Adds only the names that `owner` does not have. */
function fill(owner: object, all: Record<string, unknown>): void {
  Object.entries(all).forEach(([name, value]) => {
    if (typeof Reflect.get(owner, name) !== 'function')
      Object.defineProperty(owner, name, { value, configurable: true, writable: true });
  });
}

/** As the standard says it: everything but letters, digits, `-` and `_` gets a `\` before it. */
const escape = (text: string): string =>
  text
    .replaceAll(/[^\w\u0080-\uFFFF-]/gu, String.raw`\$&`)
    .replace(/^-?\d/u, (start) => `${start.slice(0, -1)}\\3${start.slice(-1)} `);
/** Whether the document takes the value. */
function supports(property: string, value?: string): boolean {
  if (value === undefined) return false;
  const { style } = document.createElement('div');
  style.setProperty(property, value);
  return style.getPropertyValue(property) !== '';
}

export function fillLayout(): void {
  fill(Element.prototype, {
    scrollIntoView: nothing,
    scrollTo: nothing,
    scrollBy: nothing,
    setPointerCapture: nothing,
    releasePointerCapture: nothing,
    hasPointerCapture: () => false,
  });
  fill(Document.prototype, { elementFromPoint: () => null });
  if (typeof CSS === 'undefined')
    Object.defineProperty(globalThis, 'CSS', { value: {}, configurable: true, writable: true });
  fill(CSS, { escape, supports });
}
