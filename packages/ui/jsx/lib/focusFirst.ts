/** From a button that is about to be `disabled`, which drops the focus, to the first one of its row. */
export function focusFirst(button: unknown): void {
  if (button instanceof Element) button.parentElement?.querySelector('button')?.focus();
}
