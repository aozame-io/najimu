/** The documents that apps run their unit tests in, as a test runner sets them up: without parts of a browser. */
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { JSDOM } from 'jsdom';

const url = 'http://localhost/';

export function startHappyDom(): void {
  GlobalRegistrator.register({ url });
}

/** What the window has and Bun has not, and its own events: a node of jsdom takes no others. */
export function startJsdom(): void {
  const { window } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', {
    url,
    pretendToBeVisual: true,
  });
  Object.getOwnPropertyNames(window)
    .filter((name) => !(name in globalThis) || /Event$|^EventTarget$/u.test(name))
    .forEach((name) => {
      Object.defineProperty(globalThis, name, {
        get: (): unknown => Reflect.get(window, name),
        configurable: true,
      });
    });
  Object.assign(globalThis, {
    addEventListener: window.addEventListener.bind(window),
    removeEventListener: window.removeEventListener.bind(window),
    dispatchEvent: window.dispatchEvent.bind(window),
  });
}
