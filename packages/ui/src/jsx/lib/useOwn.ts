import { useEffect, useRef, useState } from '#jsx';

/**
 * The value of a form control, as the frameworks have it for `<input>`: with `value` the app keeps it,
 * also while that is `undefined`. Without it the control does, beginning with `defaultValue`.
 */
export type OwnValue<T, Told = T> = {
  value?: T;
  /** What it begins with, where the app does not keep the value. The reset of a form goes back to it. */
  defaultValue?: T;
  onChange?: ((value: Told) => void) | undefined;
};

export function useOwn<
  T,
  Told extends T = T,
  Outer extends HTMLElement = HTMLDivElement & HTMLSpanElement,
>(given: OwnValue<T, Told>, none: T) {
  const { value, defaultValue = none, onChange } = given;
  const isKept = 'value' in given;
  // In a box: a new one is drawn also when the value is the same
  const [own, setOwn] = useState<{ value: T }>({ value: defaultValue });
  /** Counts the resets, for a control that has more to forget than its value. */
  const [resets, setResets] = useState(0);
  /** For the outer element. */
  const ref = useRef<Outer>(null);
  const first = useRef(defaultValue);
  useEffect(() => {
    if (isKept) return undefined;
    const onReset = (e: Event): void => {
      const { target } = e;
      if (!(target instanceof Element && ref.current !== null && target.contains(ref.current)))
        return;
      // The event comes before the reset: a handler may still stop it, and then the browser sets the
      // fields back itself, over what was drawn until then
      setTimeout(() => {
        if (e.defaultPrevented) return;
        setOwn({ value: first.current });
        setResets((count) => count + 1);
      });
    };
    document.addEventListener('reset', onReset);
    return () => document.removeEventListener('reset', onReset);
  }, [isKept]);
  return {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the prop is there, so it is a `T`, which may be `undefined`
    value: isKept ? (value as T) : own.value,
    change: (next: Told): void => {
      // Also where the app keeps it: it is drawn again then, and a field shows the value of the app
      setOwn({ value: next });
      onChange?.(next);
    },
    ref,
    resets,
  };
}
