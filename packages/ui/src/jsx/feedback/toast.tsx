/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useRef, useState } from '#jsx';

import { leave } from '../../shared/motion';
import { Notice, type NoticeProps } from './notice';

export type ToastProps = NoticeProps & {
  /** Take it out of the `NoticeArea`: its time is over, or the user closed it. */
  onClose: () => void;
  /** How long it stays, in seconds. The time stops while the pointer or the focus is on it. */
  seconds?: number;
};

/** `turn` begins the time again: `Toasts` gives another one when it puts other words in it. */
export function TimedToast({
  onClose,
  seconds = 6,
  actions,
  turn = 0,
  ...props
}: ToastProps & { turn?: number }) {
  const [held, setHeld] = useState(false);
  const closeRef = useRef(onClose);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // As it is now: while it fades out, `Toasts` may put other words in it, which are not to go
  const close = (): void => leave(ref.current, closeRef.current);
  const stays = held || actions !== undefined || props.tone === 'danger' || (props.busy ?? false);
  useEffect(() => {
    if (stays) return undefined;
    const timer = setTimeout(close, seconds * 1000);
    return () => clearTimeout(timer);
  }, [stays, seconds, turn]);
  return (
    <div
      ref={ref}
      data-toast=""
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      <Notice {...props} actions={actions} onClose={close} />
    </div>
  );
}

/**
 * A `Notice` in a `NoticeArea` that goes by itself. One with `actions`, one that is `busy`, or one
 * that says that something failed, stays until it is closed: nobody can be sure to read or reach it
 * in time.
 */
export function Toast(props: ToastProps) {
  return <TimedToast {...props} />;
}
