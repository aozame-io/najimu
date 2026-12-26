/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import { useEffect, useId, useRef, type ReactNode } from '#jsx';

import { cx } from '../../src/dom';

import m from '../../src/motion.module.css';
import s from './dialog.module.css';

export type DialogProps = Omit<SafeProps<'dialog'>, 'id' | 'title' | 'open'> & {
  /** What the `opens` and `closes` of a `Button` name. An app that keeps `open` needs none. */
  id?: string;
  /**
   * Whether it is open, where the app keeps that: to open it from a shortcut or after an answer. The
   * browser closes it too, on Escape: say `onClose={() => setOpen(false)}`. Left out, it is opened by
   * the `opens` of a `Button`.
   */
  open?: boolean | undefined;
  title: string;
  description?: ReactNode;
  wide?: boolean;
};

type CloseEvent = Parameters<NonNullable<DialogProps['onClose']>>[0];

/**
 * A modal dialog, closed until a `<Button opens={id}>` is pressed or `open` says so. Escape closes it,
 * and `onClose` tells an app that keeps `open`.
 */
export function Dialog({
  id: given,
  open,
  title,
  description,
  wide = false,
  className,
  children,
  onClose,
  ...props
}: DialogProps) {
  const ownId = useId();
  const id = given ?? ownId;
  const titleId = `${id}-title`;
  const titleRef = useRef<HTMLHeadingElement>(null);
  /** How many `close` events are still to come from closings that the app itself asked for. */
  const ownRef = useRef(0);
  // Only when `open` changes. The browser closes it before it tells the app: a draw in between, for
  // anything else that changed, must not open it again
  useEffect(() => {
    const dialog = titleRef.current?.closest('dialog') ?? null;
    if (open === undefined || dialog === null || dialog.open === open) return;
    if (open) dialog.showModal();
    else {
      ownRef.current += 1;
      dialog.close();
    }
  }, [open]);
  return (
    <dialog
      aria-labelledby={titleId}
      aria-describedby={description === undefined ? undefined : `${id}-description`}
      {...safeProps(props)}
      {...(onClose === undefined
        ? {}
        : {
            onClose: (e: CloseEvent) => {
              // The event comes a little after the closing. The app knows of its own, and may already
              // have opened the dialog again: told now, it would close that one
              if (ownRef.current === 0) onClose(e);
              else ownRef.current -= 1;
            },
          })}
      id={id}
      className={cx(s['dialog'], m['shows'], wide && s['is-wide'], className)}
    >
      <h2 id={titleId} ref={titleRef}>
        {title}
      </h2>
      {description === undefined ? null : <p id={`${id}-description`}>{description}</p>}
      {children}
    </dialog>
  );
}

/** The buttons at the end of a dialog: the one that goes on is last. */
export function DialogActions({ children }: { children?: ReactNode }) {
  return <div className={s['dialog-actions']}>{children}</div>;
}
