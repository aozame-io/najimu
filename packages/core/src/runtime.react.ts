/** What the components need from the framework, for React. `runtime.preact.ts` has the same for Preact, `runtime.hono.ts` for hono/jsx. */
export {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
/**
 * Gives a function that changes a state and draws it before it returns, for what the browser does right
 * after an event, such as printing.
 * `react-dom` is only loaded then: on a server a component needs `react` alone.
 */
export async function loadDrawNow(): Promise<(change: () => void) => void> {
  const { flushSync } = await import('react-dom');
  // oxlint-disable-next-line node/no-sync -- draws at once, and reads no file
  return (change) => flushSync(change);
}
/** A `<select>`, as the framework takes it. `runtime.hono.ts` has a component of its own. */
export const NativeSelect = 'select';

/** The props of an `<input>`, as the framework takes them. `runtime.hono.ts` has some to change. */
export const fieldProps = <P extends object>(props: P): P => props;
/** The same for a `<textarea>`. */
export const textAreaProps = <P extends object>(props: P): P => props;
