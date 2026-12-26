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
/** Whether the `value` of a `<select>` reaches the HTML a server writes, as the chosen `<option>`. */
export const WRITES_SELECT_VALUE = true as boolean;

/** The props of an `<input>`, as the framework takes them. `runtime.hono.ts` has some to change. */
export const fieldProps = <P extends object>(props: P): P => props;
/** The same for a `<textarea>`. */
export const textAreaProps = <P extends object>(props: P): P => props;
