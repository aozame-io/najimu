/** The buttons at the end of the rows, which the Tab key only finds on the row it is on. */

/** Whether it is one of them, or what they opened. What is pressed there, or typed, is theirs. */
export const isInActions = (target: unknown): boolean =>
  target instanceof Element && target.closest('[data-actions]') !== null;

/**
 * A finger sees the buttons of all rows, and a mouse that rests those of the row below it. From the Tab
 * key on, until the pointer is used again, the CSS hides them on all rows but the one with the focus.
 */
export function watchTabKey(tree: HTMLElement): () => void {
  const onKey = ({ key }: KeyboardEvent): void => {
    if (key === 'Tab') tree.dataset['keys'] = '';
  };
  const onPointer = (): void => {
    delete tree.dataset['keys'];
  };
  // In time for the browser to look for where the Tab key goes
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('pointermove', onPointer);
  document.addEventListener('pointerdown', onPointer);
  return () => {
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointermove', onPointer);
    document.removeEventListener('pointerdown', onPointer);
  };
}
