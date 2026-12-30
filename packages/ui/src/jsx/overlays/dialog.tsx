/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import { useId, useLayoutEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { closeQuietly, useClosedLast } from './closeQuietly';

import m from '../../shared/motion.module.css';
import s from './dialog.module.css';

/** What a `Drawer` has too. */
export type DialogBase = Omit<SafeProps<'dialog'>, 'id' | 'title' | 'open'> & {
  /** What the `opens` and `closes` of a `Button` name. An app that keeps `open` needs none. */
  id?: string;
  /**
   * Whether it is open, where the app keeps that: to open it from a shortcut or after an answer. The
   * browser closes it too, on Escape: say `onClose={() => setOpen(false)}`. Left out, it is opened by
   * the `opens` of a `Button`.
   */
  open?: boolean | undefined;
  /** What it is about, at its top. It is also its name for screen readers. */
  title: string;
  /** A few words more, below the title. */
  description?: ReactNode;
  /** More room, for a table or a form with columns. */
  wide?: boolean;
};

export type DialogProps = DialogBase & {
  /**
   * All of the window, without a frame or space around what is in it: to play something, to present. The
   * title is for screen readers alone then. Phones have no Escape: put a button with `closes` in it.
   */
  fullscreen?: boolean;
};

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
  fullscreen = false,
  className,
  children,
  ...props
}: DialogProps) {
  const ownId = useId();
  const id = given ?? ownId;
  const titleId = `${id}-title`;
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Only when `open` changes. The browser closes it before it tells the app: a draw in between, for
  // anything else that changed, must not open it again. Before the next key, not after the next
  // frame: what is typed right after a shortcut belongs in its field
  useLayoutEffect(() => {
    const dialog = titleRef.current?.closest('dialog') ?? null;
    if (open === undefined || dialog === null || dialog.open === open) return;
    if (open) dialog.showModal();
    else closeQuietly(dialog);
  }, [open]);
  useClosedLast(titleRef);
  const unseen = fullscreen ? s['unseen'] : undefined;
  return (
    <dialog
      aria-labelledby={titleId}
      aria-describedby={description === undefined ? undefined : `${id}-description`}
      {...safeProps(props)}
      id={id}
      className={cx(
        s['dialog'],
        m['shows'],
        wide && s['is-wide'],
        fullscreen && s['is-fullscreen'],
        className,
      )}
    >
      <h2 id={titleId} ref={titleRef} className={unseen}>
        {title}
      </h2>
      {description === undefined ? null : (
        <p id={`${id}-description`} className={unseen}>
          {description}
        </p>
      )}
      {children}
    </dialog>
  );
}

/** The buttons at the end of a dialog: the one that goes on is last. */
export function DialogActions({ children }: { children?: ReactNode }) {
  return <div className={s['dialog-actions']}>{children}</div>;
}
