/**
 * What the components need from the framework, for Preact, under React's names (`runtime.react.ts`).
 * Without preact/compat.
 */
import { options, type ComponentChildren, type JSX } from 'preact';

export { createContext } from 'preact';
export {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'preact/hooks';
// The JSX runtime too (`#jsx/jsx-runtime`), so that where Preact comes from is said only here
export { Fragment, jsx, jsxDEV, jsxs, type JSX } from 'preact/jsx-runtime';
export type ReactNode = ComponentChildren;
export type ReactElement = JSX.Element;
/** `Omit` for each member of a union: Preact types `<input>` by its `type`. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
/** `className` is a plain string here; Preact also takes a signal, which `cx` could not join. */
export type ComponentProps<T extends keyof JSX.IntrinsicElements> = OmitEach<
  JSX.IntrinsicElements[T],
  'className'
> & { className?: string | undefined };
function drawNow(change: () => void): void {
  const before = { ...options };
  options.debounceRendering = (draw) => draw();
  try {
    change();
  } finally {
    delete options.debounceRendering;
    Object.assign(options, before);
  }
}
/**
 * Gives a function that changes a state and draws it before it returns, for what the browser does right
 * after an event, such as printing.
 */
export const loadDrawNow = (): Promise<(change: () => void) => void> => Promise.resolve(drawNow);
/** A `<select>`, as the framework takes it. `runtime.hono.ts` has a component of its own. */
export const NativeSelect = 'select';

/** The props of an `<input>`, as the framework takes them. `runtime.hono.ts` has some to change. */
export const fieldProps = <P extends object>(props: P): P => props;
/** The same for a `<textarea>`. */
export const textAreaProps = <P extends object>(props: P): P => props;
