/** What the components need from the framework, for hono/jsx, under React's names (`runtime.react.ts`). */
import type { Child } from 'hono/jsx';
import type { JSX } from 'hono/jsx/jsx-runtime';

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
export type ReactNode = Child;
export type ReactElement = JSX.Element;
export type ComponentProps<T extends keyof JSX.IntrinsicElements> = JSX.IntrinsicElements[T];
/** Whether the `value` of a `<select>` reaches the HTML a server writes, as the chosen `<option>`. */
export const WRITES_SELECT_VALUE = false as boolean;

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
