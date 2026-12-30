import { fillState, firstReached, focused, hasState, setState } from './states';

/** Where the focus was before each dialog. */
const before = new WeakMap<Element, HTMLElement>();

function open(dialog: HTMLDialogElement, isModal: boolean): void {
  if (dialog.open) return;
  const from = focused();
  if (from !== undefined) before.set(dialog, from);
  dialog.setAttribute('open', '');
  setState(dialog, ':modal', isModal);
  firstReached(dialog)?.focus();
}

function close(dialog: HTMLDialogElement, value?: string): void {
  if (!dialog.open) return;
  dialog.removeAttribute('open');
  setState(dialog, ':modal', false);
  if (value !== undefined) dialog.returnValue = value;
  before.get(dialog)?.focus();
  before.delete(dialog);
  // A browser tells it a moment later, when the dialog is already closed
  setTimeout(() => {
    dialog.dispatchEvent(new Event('close'));
  });
}

/** Whether a dialog here can be shown, and says that it is. */
function isThere(): boolean {
  const dialog = document.createElement('dialog');
  document.body.append(dialog);
  try {
    dialog.showModal();
    return dialog.matches(':modal') && document.querySelector('dialog:modal') === dialog;
  } catch {
    return false;
  } finally {
    dialog.remove();
  }
}

export function fillDialogs(): void {
  if (isThere()) return;
  fillState(':modal');
  Object.assign(HTMLDialogElement.prototype, {
    show(this: HTMLDialogElement) {
      open(this, false);
    },
    showModal(this: HTMLDialogElement) {
      open(this, true);
    },
    close(this: HTMLDialogElement, value?: string) {
      close(this, value);
    },
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const top = [...document.querySelectorAll('dialog')].findLast((el) => hasState(el, ':modal'));
    if (top?.dispatchEvent(new Event('cancel', { cancelable: true })) === true) close(top);
  });
}
