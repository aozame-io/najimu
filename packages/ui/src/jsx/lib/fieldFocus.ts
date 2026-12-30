import { useLayoutEffect, useRef } from '#jsx';

/** What a form library asks of every control, and an `<input>` does by itself. */
export type FieldFocus = {
  /**
   * The element of the control that takes the focus, such as to go to the first field with an error. In
   * a control of several fields it is the first.
   */
  ref?:
    | ((element: HTMLElement | null) => unknown)
    | { current: HTMLElement | null }
    | null
    | undefined;
  /** The focus came into the control, from outside of it. */
  onFocus?: ((e: FieldFocusEvent) => void) | undefined;
  /** The focus left the control. Not called on the way from one part of it to another. */
  onBlur?: ((e: FieldFocusEvent) => void) | undefined;
};
type FieldFocusEvent = {
  target: EventTarget | null;
  relatedTarget: EventTarget | null;
};
type FieldRef = NonNullable<FieldFocus['ref']>;

/** What a user knows as the field. A list or a calendar in it comes after it. */
const fieldIn = (outer: HTMLElement): HTMLElement | null =>
  outer.matches('input, select')
    ? outer
    : (outer.querySelector<HTMLElement>('[role="combobox"], input:checked') ??
      outer.querySelector<HTMLElement>(
        'input:not([type="hidden"], [tabindex="-1"]), select, [tabindex="0"]',
      ));

const isFunction = (it: unknown): it is () => unknown => typeof it === 'function';
/** Tells the app the element, and gives back what takes it away again. */
function give(ref: FieldRef, element: HTMLElement): () => unknown {
  if (typeof ref !== 'function') {
    ref.current = element;
    return () => (ref.current = null);
  }
  const clean = ref(element);
  return isFunction(clean) ? clean : () => ref(null);
}

/** `ref`, `onFocus` and `onBlur` for a control of more than one element. `outer` is the one around it. */
export function useFieldFocus(
  { ref, onFocus, onBlur }: FieldFocus,
  outer: { readonly current: HTMLElement | null },
): void {
  const givenRef = useRef<{ ref?: FieldRef; element?: HTMLElement; take?: () => unknown }>({});
  // After each time it is drawn: the element may be another one then
  useLayoutEffect(() => {
    const box = outer.current;
    if (box === null) return undefined;
    const element = (ref && fieldIn(box)) ?? undefined;
    const { current } = givenRef;
    if (current.ref !== ref || current.element !== element) {
      current.take?.();
      givenRef.current = ref && element ? { ref, element, take: give(ref, element) } : {};
    }
    const tell = (e: FocusEvent): void => {
      if (e.relatedTarget instanceof Node && box.contains(e.relatedTarget)) return;
      (e.type === 'focusin' ? onFocus : onBlur)?.(e);
    };
    box.addEventListener('focusin', tell);
    box.addEventListener('focusout', tell);
    return () => {
      box.removeEventListener('focusin', tell);
      box.removeEventListener('focusout', tell);
    };
  });
  useLayoutEffect(
    () => () => {
      givenRef.current.take?.();
      givenRef.current = {};
    },
    [],
  );
}

/** The `data-…` that the app gives, such as `data-testid`, for the outer element. */
export const dataOf = (props: object): Record<string, unknown> =>
  Object.fromEntries(Object.entries(props).filter(([name]) => name.startsWith('data-')));
