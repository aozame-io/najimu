type Press = Pick<MouseEvent, 'clientX' | 'clientY' | 'target'>;

/** The dimmed page is part of the dialog for the browser: only the place tells them apart. */
function isBeside(dialog: HTMLDialogElement, { target, clientX, clientY }: Press): boolean {
  if (target !== dialog) return false;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
}

/**
 * Tells of a press on the dimmed page around an open dialog. Not of one that began in the dialog: marking the text of
 * a field often ends beside it. `closedby="any"` of HTML does the same, but Safari knows it only from 27.3 on.
 */
export function onPressBeside(dialog: HTMLDialogElement, run: () => void): () => void {
  let began = false;
  const onDown = (e: PointerEvent): void => {
    began = isBeside(dialog, e);
  };
  const onClick = (e: MouseEvent): void => {
    const isPress = began && isBeside(dialog, e);
    began = false;
    if (isPress) run();
  };
  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('click', onClick);
  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('click', onClick);
  };
}
