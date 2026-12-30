/** What the components need from the framework, for hono/jsx, under React's names (`runtime.react.ts`). */
import { cloneElement, Fragment, isValidElement, type Child } from 'hono/jsx';
import { flushSync } from 'hono/jsx/dom';
import { jsx, type JSX } from 'hono/jsx/jsx-runtime';

export {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'hono/jsx';
export { useEffect } from './runtime.honoEffects';
/**
 * Gives a function that changes a state and draws it before it returns, for what the browser does right
 * after an event, such as printing.
 */
export const loadDrawNow = (): Promise<(change: () => void) => void> => Promise.resolve(flushSync);
export type ReactNode = Child;
export type ReactElement = JSX.Element;
export type ComponentProps<T extends keyof JSX.IntrinsicElements> = JSX.IntrinsicElements[T];

/** What hono/jsx takes in another way than React and Preact. */
type Taken = {
  value?: unknown;
  defaultValue?: unknown;
  checked?: unknown;
  defaultChecked?: unknown;
  readOnly?: unknown;
};

/**
 * The props of an `<input>`, as hono/jsx takes them.
 *
 * - It knows no `defaultValue` and `defaultChecked`. It writes `value` and `checked` only when they
 *   change, so what the field starts with can go there, and what the user does to it stays
 * - On a server it writes `readOnly={false}` as `readOnly="false"`, which locks the field
 */
export function fieldProps<P extends object>(props: P): P {
  const { defaultValue, defaultChecked, readOnly, ...rest }: P & Taken = props;
  const { value = defaultValue, checked = defaultChecked } = rest;
  const taken = {
    ...rest,
    ...(value === undefined ? {} : { value }),
    ...(checked === undefined ? {} : { checked }),
    ...(readOnly === true ? { readOnly } : {}),
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same props, under names that hono/jsx knows
  return taken as unknown as P;
}

/** The same for a `<textarea>`, whose text a server has to write between the tags. */
export function textAreaProps<P extends object>(props: P): P {
  const own: P & Taken = fieldProps(props);
  return typeof document === 'undefined' && own.value !== undefined
    ? { ...own, children: own.value }
    : own;
}

/** The text of an `<option>`, which is its value where it has none. */
const textOf = (children: unknown): string =>
  Array.isArray(children)
    ? children.map(textOf).join('')
    : typeof children === 'string' || typeof children === 'number'
      ? String(children)
      : '';

/** The children of a `<select>`, with `selected` on the options that are chosen. */
function marked(children: Child, isChosen: (value: string) => boolean): Child {
  if (Array.isArray(children)) return children.map((one) => marked(one, isChosen));
  if (!isValidElement(children)) return children;
  const { tag, key } = children;
  const props: { value?: unknown; children?: Child } = children.props;
  const inside = props.children;
  let copy;
  if (tag === 'option') {
    const value: unknown = props.value ?? textOf(inside);
    copy = cloneElement(children, { selected: isChosen(String(value)) });
  } else if (tag === 'optgroup' || tag === '' || tag === Fragment) {
    const own = marked(inside, isChosen);
    copy = cloneElement(children, {}, ...(Array.isArray(own) ? own : [own]));
  } else return children;
  if (key !== undefined) copy.key = key;
  return copy;
}

const selectOf = (props: Record<string, unknown>): ReactElement =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the type that JSX itself has for it
  jsx('select', props) as unknown as ReactElement;

/**
 * A `<select>` that starts with its `defaultValue`, and whose `value` is in the HTML of a server.
 * hono/jsx has neither, so the `<option>` says it. An option inside a component of the app is not
 * seen here.
 */
export function NativeSelect(props: ComponentProps<'select'>): ReactElement {
  const { defaultValue, ...rest }: Taken & { children?: Child } = props;
  const given: unknown = rest.value ?? defaultValue;
  if (given === undefined || given === null) return selectOf(rest);
  const values = new Set((Array.isArray(given) ? given : [given]).map(String));
  const { value, ...others } = rest;
  // A server has no use for `value`, and in the browser hono/jsx takes one that is not a list
  const isKept = value !== undefined && !Array.isArray(value) && typeof document !== 'undefined';
  return selectOf({
    ...others,
    ...(isKept ? { value } : {}),
    children: marked(rest.children, (one) => values.has(one)),
  });
}
