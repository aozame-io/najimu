/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref, wordsOf, linkOf } from '#core/internal';
import { CloseIcon } from '#icons';
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Button, IconButton } from '../buttons/button';
import { isShown } from '../lists/moreParts';
import { enCommon } from '../words/wordsCommon';
import { Dialog, DialogActions, type DialogBase } from './dialog';
import { aboveKeyboard, pullToClose } from './sheet';

import s from './modals.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type DrawerProps = DialogBase & {
  /**
   * `bottom` is a sheet that comes up from the bottom, as on phones: as high as what is in it, and
   * pulling its handle down closes it, as the close button does.
   */
  side?: 'start' | 'end' | 'bottom';
  /** The name of the button that closes it: `Close`. */
  closeLabel?: string;
};

/**
 * A `Dialog` at an edge of the window, for a menu on small screens, the details of a row, or at the
 * bottom the choices of a phone app. Following a link in it closes it, as the page may change without
 * being loaded.
 */
export function Drawer(all: DrawerProps) {
  const { id: given, side = 'end', closeLabel, className, children, ...props } = all;
  const words = useWords();
  const ownId = useId();
  const id = given ?? ownId;
  const closeRef = useRef<HTMLSpanElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const isSheet = side === 'bottom';
  useEffect(() => {
    const handle = handleRef.current;
    const dialog = handle?.closest('dialog');
    if (handle === null || dialog === null || dialog === undefined) return undefined;
    const stopPull = pullToClose(handle, dialog);
    const stopKeyboard = aboveKeyboard(dialog);
    return () => {
      stopPull();
      stopKeyboard();
    };
  }, [isSheet]);
  useEffect(() => {
    const dialog = closeRef.current?.closest('dialog');
    if (dialog === null || dialog === undefined) return undefined;
    const onClick = (e: MouseEvent): void => {
      if (linkOf(e) !== undefined) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);
  return (
    <Dialog
      {...props}
      id={id}
      className={cx(
        s['drawer'],
        side === 'start' && s['is-start'],
        isSheet && s['is-bottom'],
        className,
      )}
    >
      {/* Only for a finger or the mouse: the button beside it closes the sheet for everyone */}
      {isSheet ? <span ref={handleRef} className={s['handle']} aria-hidden="true" /> : null}
      <span ref={closeRef} className={s['close']}>
        <IconButton size="s" icon={<CloseIcon />} label={closeLabel ?? words.close} closes={id} />
      </span>
      {children}
    </Dialog>
  );
}

export type ConfirmDialogProps = {
  /** What the `opens` of a `Button` names. An app that keeps `open` needs none. */
  id?: string;
  /**
   * Whether it is open, where the app keeps that: before leaving a page, or from the item of a menu.
   * As in `Dialog`, with `onClose={() => setOpen(false)}`.
   */
  open?: boolean | undefined;
  /** It was closed, whatever the answer was. Not called when the app closes it with `open`. */
  onClose?: (() => void) | undefined;
  /** The question, with what it is about: `Delete “Report”?`. */
  title: string;
  /** What happens, and whether it can be undone. */
  description: ReactNode;
  /** What the button does, not `OK` or `Yes`: `Delete`. */
  confirmLabel: string;
  /** The name of the button that changes nothing, in place of `Cancel`. */
  cancelLabel?: string;
  /** The person said yes. */
  onConfirm?: () => void;
  /** The user said no: with the button, with Escape, or with the back of a phone. */
  onCancel?: (() => void) | undefined;
  /**
   * Sends a form instead: the address it is posted to, which works without client JavaScript, or in
   * React a server action.
   */
  action?: ComponentProps<'form'>['action'];
  /** What the form sends along, as hidden fields. */
  children?: ReactNode;
  /** `danger`, unless it is given: most of what is asked about takes something away. */
  tone?: 'neutral' | 'danger';
  /**
   * What was confirmed is under way: the dialog stays, and nothing in it can be pressed. Once it is
   * over the dialog closes by itself, or stays when there is an `error`. Say it in `onConfirm`, before
   * anything is waited for: a dialog that is confirmed with nothing under way closes at once.
   */
  busy?: boolean;
  /** Why it did not work, for the user. It shows over the buttons, and is read at once. */
  error?: ReactNode;
};

/** Keeps the dialog around `ref` open while what was confirmed is under way, and closes it after. */
function useWaiting(open: boolean | undefined, busy: boolean, hasError: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  /** How often it was confirmed. */
  const [asked, setAsked] = useState(0);
  const staysRef = useRef(false);
  const wasBusyRef = useRef(false);
  /** An error that the user has closed the dialog on: it is not shown when they come back. */
  const [isSeen, setIsSeen] = useState(false);
  // The dialog says nothing when the app closes it
  useEffect(() => {
    if (open === false) setIsSeen(true);
  }, [open]);
  useEffect(() => {
    const dialog = ref.current?.closest('dialog') ?? null;
    if (dialog === null) return undefined;
    staysRef.current = busy || hasError;
    const isOver = wasBusyRef.current && !busy;
    wasBusyRef.current = busy;
    if (isOver && !hasError) dialog.close();
    if (!busy) return undefined;
    setIsSeen(false);
    // Escape asks twice: the key, and the `cancel` that phones have for going back. A browser may
    // close the dialog at the second `cancel` whatever the page says, so the key is stopped too
    // On the document, as the focus is on the page after a press that gave it to nothing
    const stay = (e: Event): void => {
      if (e.type === 'cancel' || (e instanceof KeyboardEvent && e.key === 'Escape'))
        e.preventDefault();
    };
    dialog.addEventListener('cancel', stay);
    document.addEventListener('keydown', stay);
    return () => {
      dialog.removeEventListener('cancel', stay);
      document.removeEventListener('keydown', stay);
    };
  }, [busy, hasError]);
  useEffect(() => {
    if (asked === 0) return undefined;
    // What the app said to it is drawn by now, in a draw of its own
    const timer = setTimeout(() => {
      if (!staysRef.current) ref.current?.closest('dialog')?.close();
    });
    return () => clearTimeout(timer);
  }, [asked]);
  return {
    ref,
    isSeen,
    onClosed: () => setIsSeen(true),
    onAsked: () => setAsked((count) => count + 1),
  };
}

/** Asks before something that cannot be undone. The focus starts on the button that does nothing. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const words = useWords();
  const {
    id: given,
    open,
    onClose,
    title,
    description,
    confirmLabel,
    cancelLabel = words.cancel,
    onConfirm,
    onCancel,
    action,
    children,
    tone = 'danger',
    busy = false,
    error,
  } = props;
  const ownId = useId();
  const id = given ?? ownId;
  const hasError = isShown(error) && !busy;
  const { ref, isSeen, onClosed, onAsked } = useWaiting(open, busy, hasError);
  const confirm = (): void => {
    onConfirm?.();
    onAsked();
  };
  const actions = (
    <DialogActions>
      <Button closes={id} disabled={busy} onClick={() => onCancel?.()}>
        {cancelLabel}
      </Button>
      <Button
        emphasis="strong"
        tone={tone}
        busy={busy}
        // With nothing to tell the app the browser closes it, without client JavaScript too
        {...(action === undefined
          ? onConfirm === undefined
            ? { closes: id }
            : { onClick: confirm }
          : { type: 'submit' as const, onClick: () => onConfirm?.() })}
      >
        {confirmLabel}
      </Button>
    </DialogActions>
  );
  return (
    <Dialog
      {...{ id, open, title, description }}
      onClose={() => {
        onClosed();
        onClose?.();
      }}
      role="alertdialog"
      // Also of a field for files in it, which has a `cancel` of its own that goes up to here
      onCancel={(e: { target: unknown; currentTarget: unknown }) => {
        if (e.target === e.currentTarget && !busy) onCancel?.();
      }}
    >
      <div ref={ref} className={s['failed']} role="alert">
        {hasError && !isSeen ? error : null}
      </div>
      {action === undefined ? (
        actions
      ) : (
        <form
          action={typeof action === 'string' ? safeHref(action).href : action}
          {...(typeof action === 'string' ? { method: 'post' } : {})}
          onSubmit={onAsked}
        >
          {children}
          {actions}
        </form>
      )}
    </Dialog>
  );
}
