/**
 * Puts the copies of elements where the elements are on the page. A picture is drawn from a copy that has
 * no window: nothing scrolls in it, so what stays in sight while the page scrolls would be somewhere else.
 */
import { NO_PICTURE } from './leaveOut';

type Point = { left: number; top: number };

const INSETS = ['inset', 'inset-block', 'inset-inline'];

const px = (length: number): string => `${String(length)}px`;

/** How far `position: sticky` has moved the element from its place in the text. */
function stuckBy(element: HTMLElement): Point {
  const now = element.getBoundingClientRect();
  const { style } = element;
  const isStyled = element.hasAttribute('style');
  const [value, priority] = [style.position, style.getPropertyPriority('position')];
  // Only until it is measured: the page is not drawn in between
  style.setProperty('position', 'static', 'important');
  const own = element.getBoundingClientRect();
  // Not as an attribute, which a strict Content-Security-Policy refuses
  if (value === '') style.removeProperty('position');
  else style.setProperty('position', value, priority);
  // Asked again, as Chrome writes the attribute only then, and would leave an empty one
  if (!isStyled && element.hasAttribute('style')) element.removeAttribute('style');
  return { left: now.left - own.left, top: now.top - own.top };
}

const isScrolled = (element: Element | null): boolean =>
  element !== null && (element.scrollLeft !== 0 || element.scrollTop !== 0);

/** Where the copy goes. Undefined for all that is in its place already. */
function placeOf(node: Node, corner: Point): Record<string, string> | undefined {
  if (!(node instanceof HTMLElement)) return undefined;
  const { position, left, top, zIndex } = getComputedStyle(node);
  if (position === 'sticky') {
    const by = stuckBy(node);
    // What scrolls beside it is moved with a `transform`, which would be over it
    const isOver = zIndex === 'auto' && isScrolled(node.parentElement);
    return {
      position: 'relative',
      left: px(by.left),
      top: px(by.top),
      ...(isOver ? { 'z-index': '1' } : {}),
    };
  }
  // It counts from the window, unless something around it is transformed: then that is its `offsetParent`
  if (position !== 'fixed' || node.offsetParent !== null) return undefined;
  return {
    left: px(Number.parseFloat(left) - corner.left),
    top: px(Number.parseFloat(top) - corner.top),
  };
}

/** The hooks of modern-screenshot that do it, for a picture of `root` with `corner` (in the window) at its left top. */
export function placed(
  root: Element,
  corner: Point,
): {
  onNode: (node: Node) => void;
  onCopy: (copy: Node) => void;
  onWhole: (copy: Node) => void;
} {
  const { scrollLeft, scrollTop } = root;
  const isPage = root === document.scrollingElement;
  // An element is asked for before what is in it, and its copy is ready after that
  const open: (Record<string, string> | undefined)[] = [];
  let last: Node | undefined;
  return {
    onNode: (node) => {
      if (node.nodeType !== Node.TEXT_NODE) open.push(placeOf(node, corner));
    },
    onCopy: (copy) => {
      // A frame is copied as the page in it, and that copy is told twice
      if (copy === last) return;
      last = copy;
      const place = open.pop();
      if (!(copy instanceof HTMLElement || copy instanceof SVGElement)) return;
      if (place !== undefined) {
        // The library writes all four, and the logical ones after them, which would win
        INSETS.forEach((name) => {
          copy.style.removeProperty(name);
        });
        Object.entries(place).forEach(([name, value]) => {
          copy.style.setProperty(name, value);
        });
      }
      // Unseen, but still taking its place, so that nothing beside it moves
      if (copy.hasAttribute(NO_PICTURE)) copy.style.setProperty('opacity', '0', 'important');
    },
    onWhole: (copy) => {
      // The library moves what is in a scrolled element by how far it is scrolled. The page is all there
      if (!isPage || (scrollLeft === 0 && scrollTop === 0)) return;
      [...copy.childNodes].forEach((child) => {
        if (!(child instanceof HTMLElement) || child.style.transform === '') return;
        const { a, b, c, d, e, f } = new DOMMatrix(child.style.transform);
        const back = new DOMMatrix([a, b, c, d, e + scrollLeft, f + scrollTop]);
        // Also one that does nothing would hold the fixed elements in it
        child.style.transform = back.isIdentity ? 'none' : back.toString();
      });
    },
  };
}
