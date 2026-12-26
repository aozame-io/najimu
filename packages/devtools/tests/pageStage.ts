/** What the tests of the tools over a page stand on: colors that happy-dom can paint, and a pointer. */
import { afterEach, beforeEach } from 'bun:test';

export const RED = '#ff0000';

/** Colors, and a style sheet with variables. Call it once in a test file, after `setupDom`. */
export function setupPage(): void {
  let painted = '';
  let style: HTMLStyleElement;
  beforeEach(() => {
    Object.assign(HTMLCanvasElement.prototype, {
      getContext: () => ({
        clearRect: () => undefined,
        fillRect: () => undefined,
        set fillStyle(value: string) {
          painted = value;
        },
        getImageData: () => ({ data: painted === RED ? [255, 0, 0, 255] : [0, 0, 0, 0] }),
      }),
    });
    Object.defineProperty(globalThis, 'CSS', {
      configurable: true,
      value: { supports: (_: string, value: string) => value.startsWith('#') },
    });
    style = document.createElement('style');
    style.textContent = `body { --brand: ${RED}; --najimu-accent: ${RED}; --tw-ring: ${RED}; --space: 4px }`;
    document.head.append(style);
  });
  afterEach(() => {
    style.remove();
    Reflect.deleteProperty(globalThis, 'EyeDropper');
  });
}

/** What the tools put on the page, outside of the bar. */
export const allOver = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];
export const oneOver = (selector: string): HTMLElement => {
  const [el] = allOver(selector);
  if (el === undefined) throw new Error(`no ${selector}`);
  return el;
};

/** Without a place of its own, which happy-dom has not: the element the pointer is on. */
export const pointAt = (el: Element): void => {
  document.elementFromPoint = () => el;
  document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
};
export const click = (el: Element): MouseEvent => {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 });
  el.dispatchEvent(event);
  return event;
};
export const target = (): HTMLElement => {
  const el = document.createElement('p');
  el.textContent = 'Hello';
  Object.assign(el.style, { backgroundColor: RED, color: RED });
  document.body.append(el);
  return el;
};
/** An eyedropper that takes `hex`, or that the user leaves with Escape. */
export const giveDropper = (hex: string | undefined): void => {
  Object.assign(globalThis, {
    EyeDropper: class {
      open = (): Promise<{ sRGBHex: string }> =>
        hex === undefined
          ? Promise.reject(new DOMException('left', 'AbortError'))
          : Promise.resolve({ sRGBHex: hex });
    },
  });
};
