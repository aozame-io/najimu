/** What a component hands on to an element of the page, without what can run a script there. */
import type { ComponentProps } from '#jsx';

/** HTML as a string, which would replace what the component draws and run what is in it. */
type Html = 'dangerouslySetInnerHTML' | 'innerHTML' | 'outerHTML' | 'srcDoc' | 'srcdoc';

/** The elements that take props from the app. */
type Tag = 'a' | 'button' | 'dialog' | 'div' | 'h1' | 'input' | 'select' | 'textarea';

/** The props of an element, as a component takes them: those that take HTML cannot be written. */
export type SafeProps<T extends Tag> = ComponentProps<T> & Partial<Record<Html, never>>;

const HTML = new Set(['dangerouslysetinnerhtml', 'innerhtml', 'outerhtml', 'srcdoc']);
const ADDRESSES = new Set(['href', 'xlinkhref', 'xlink:href', 'action', 'formaction']);

/**
 * Whether an address runs a script when it is followed. Read as a browser does, which leaves out spaces
 * and controls before it, and tabs and line ends anywhere.
 */
const runs = (address: unknown): boolean =>
  // As the text that ends up in the page: data can hold more than the types say
  /^[\0-\u0020]*javascript:/iu.test(String(address).replaceAll(/[\t\n\r]/gu, ''));

/** What no element takes as text: a handler, the action of a form in React, and a prop that is not set. */
const isNoText = (value: unknown): boolean =>
  typeof value === 'function' || value === undefined || value === null || value === false;

/**
 * The `href` of a link that the app gives, to spread: any address but `javascript:`, with which there is
 * none. It is no
 * check for a text from anybody, such as a file or an answer: there, allow only the kinds that are meant.
 */
export const safeHref = (address: string): { href?: string } =>
  runs(address) ? {} : { href: address };

function isUnsafe(name: string, value: unknown): boolean {
  const key = name.toLowerCase();
  if (HTML.has(key)) return true;
  if (isNoText(value)) return false;
  // `onclick="…"` is a script in the page, which a content security policy is there to stop
  return key.startsWith('on') || (ADDRESSES.has(key) && runs(value));
}

/**
 * The props for an element, without HTML as a string, handlers that are no function and addresses that
 * run a script. The types keep them out already. This is for props that come from data, as
 * `{...settings}` does.
 */
export function safeProps<P extends object>(props: P): P {
  const unsafe = Object.entries(props).filter(([name, value]) => isUnsafe(name, value));
  if (unsafe.length === 0) return props;
  const left = new Set(unsafe.map(([name]) => name));
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same props, without some that the types do not allow
  return Object.fromEntries(Object.entries(props).filter(([name]) => !left.has(name))) as P;
}
