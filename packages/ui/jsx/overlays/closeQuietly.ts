import { useLayoutEffect } from '#jsx';

/**
 * Safari leaves the focus in a dialog that fades away, when it was nowhere before. What is typed then would go into a field
 * that nobody sees.
 */
function letGo(dialog: HTMLDialogElement): void {
  const at = document.activeElement;
  if (!dialog.open && at instanceof HTMLElement && dialog.contains(at)) at.blur();
}

/**
 * Closes a dialog for the app, which knows of it. The `close` event comes a little later, when the app may
 * have opened the dialog again: told then, it would close that one.
 */
export function closeQuietly(dialog: HTMLDialogElement): void {
  if (!dialog.open) return;
  dialog.addEventListener('close', (e) => e.stopImmediatePropagation(), {
    capture: true,
    once: true,
  });
  dialog.close();
  letGo(dialog);
}

/**
 * Closes the dialog when it goes away while it is open, as in `{asks && <Dialog open … />}`. The browser
 * gives the focus back only on closing. Without it a screen reader is at the top of the page.
 */
export function useClosedLast(ref: { readonly current: HTMLElement | null }): void {
  // Before the element is taken off the page: the cleanup of `useEffect` comes after that in React
  useLayoutEffect(() => {
    const dialog = ref.current?.closest('dialog') ?? null;
    return dialog === null ? undefined : () => closeQuietly(dialog);
  }, [ref]);
}
