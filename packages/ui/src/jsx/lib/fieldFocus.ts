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

/** From the one a user knows as the field to any other. A calendar or a list in it comes last. */
const PLACES = [
  '[role="combobox"]',
  'input:checked',
  'input:not([type="hidden"], [tabindex="-1"]), select',
  '[tabindex="0"]',
];
const fieldIn = (outer: HTMLElement): HTMLElement | null =>
  outer.matches('input, select')
    ? outer
    : (PLACES.map((place) => outer.querySelector<HTMLElement>(place)).find((el) => el !== null) ??
      null);

const isFunction = (it: unknown): it is () => void => typeof it === 'function';
/** Tells the app the element, and gives back what takes it away again. */
function give(ref: FieldRef, element: HTMLElement): () => void {
  if (typeof ref !== 'function') {
    ref.current = element;
    return () => {
      ref.current = null;
    };
  }
  const clean = ref(element);
  return () => {
    if (isFunction(clean)) clean();
    else ref(null);
  };
}

/** `ref`, `onFocus` and `onBlur` for a control of more than one element. `outer` is the one around it. */
export function useFieldFocus(
  { ref, onFocus, onBlur }: FieldFocus,
  outer: { readonly current: HTMLElement | null },
): void {
  const givenRef = useRef<{ ref: FieldRef; element: HTMLElement; take: () => void } | null>(null);
  // After each time it is drawn: the element may be another one then
  useLayoutEffect(() => {
    const element = ref && outer.current !== null ? fieldIn(outer.current) : null;
    const given = givenRef.current;
    if (given?.ref === ref && given?.element === element) return;
    given?.take();
    givenRef.current = ref && element !== null ? { ref, element, take: give(ref, element) } : null;
  });
  useLayoutEffect(
    () => () => {
      givenRef.current?.take();
      givenRef.current = null;
    },
    [],
  );
  useLayoutEffect(() => {
    const box = outer.current;
    if (box === null || (onFocus === undefined && onBlur === undefined)) return undefined;
    const from = (tell: FieldFocus['onBlur']) => (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && box.contains(e.relatedTarget)) return;
      tell?.(e);
    };
    const enter = from(onFocus);
    const leave = from(onBlur);
    box.addEventListener('focusin', enter);
    box.addEventListener('focusout', leave);
    return () => {
      box.removeEventListener('focusin', enter);
      box.removeEventListener('focusout', leave);
    };
  });
}

/** The `data-…` that the app gives, such as `data-testid`, for the outer element. */
export const dataOf = (props: object): Record<string, unknown> =>
  Object.fromEntries(Object.entries(props).filter(([name]) => name.startsWith('data-')));
