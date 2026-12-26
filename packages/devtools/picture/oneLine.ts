/**
 * Keeps text on one line in a picture when it is on one line on the page. Safari sets the text of a picture
 * a hair wider than that of the page, so the last word of a box as wide as its text went to a second line.
 *
 * A page of code has tens of thousands of texts, many of them in one element. So an element is measured once
 * for all of its texts, and no text is looked for by going through the others.
 */
/** Whether everything in the element is beside each other, and so on one line. */
function onOneLine(element: Element): boolean {
  const range = document.createRange();
  range.selectNodeContents(element);
  let top = -Infinity;
  let bottom = Infinity;
  [...range.getClientRects()].forEach((rect) => {
    if (rect.width === 0) return;
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  });
  return top !== -Infinity && top < bottom;
}

/** The `white-space` that breaks no line and treats spaces as before. */
const UNBROKEN: Record<string, string> = { 'pre-wrap': 'pre', 'break-spaces': 'pre' };

function kept(element: Element): string | undefined {
  if (!onOneLine(element)) return undefined;
  return UNBROKEN[getComputedStyle(element).whiteSpace] ?? 'nowrap';
}

const isBlank = (text: string): boolean => text.trim() === '';

/** The two hooks of modern-screenshot that do it, for one picture. */
export function oneLine(): { filter: (node: Node) => boolean; onCloneNode: (copy: Node) => void } {
  const byElement = new Map<Element, string | undefined>();
  const keptOf = (element: Element): string | undefined => {
    if (!byElement.has(element)) byElement.set(element, kept(element));
    return byElement.get(element);
  };
  /** What to write for each text of the page, in order. */
  const keeps: (string | undefined)[] = [];
  /** Where in `keeps` the texts with the same words are. */
  const places = new Map<string, number[]>();
  return {
    // Asked for each node of the page in order, just before it is copied
    filter: (node) => {
      if (!(node instanceof Text) || isBlank(node.data)) return true;
      const same = places.get(node.data);
      if (same === undefined) places.set(node.data, [keeps.length]);
      else same.push(keeps.length);
      keeps.push(node.parentElement === null ? undefined : keptOf(node.parentElement));
      return true;
    },
    onCloneNode: (copy) => {
      // The next one is at the end, to be taken off
      const left = new Map([...places].map(([text, same]) => [text, same.toReversed()]));
      const texts = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      let at = 0;
      // oxlint-disable-next-line no-restricted-syntax -- a TreeWalker is read node by node
      while (texts.nextNode()) {
        const { textContent: text, parentElement } = texts.currentNode;
        if (text === null || isBlank(text)) continue;
        const same = left.get(text) ?? [];
        // oxlint-disable-next-line no-restricted-syntax -- goes on from the last text that was found
        while ((same.at(-1) ?? at) < at) same.pop();
        // A few elements are copied as something else, with text that the page does not have
        const found = same.pop();
        if (found === undefined) continue;
        at = found + 1;
        const keep = keeps[found];
        if (keep !== undefined) parentElement?.style.setProperty('white-space', keep);
      }
    },
  };
}
