import { createContext, useContext, type ReactNode } from '#jsx';

import type { NoticeTone } from './notice';

export type ToastOptions = {
  /** What kind of news it is. It decides the color and the icon. */
  tone?: NoticeTone;
  /** A few words in bold above the text, when the text is longer than a sentence. */
  title?: ReactNode;
  /**
   * A name of your own for it. A toast with the same `id` that is still there gets the new words and
   * options in its place: first `Sending…` with `busy`, then `Sent`.
   */
  id?: string;
  /** What it tells of is still going on: a ring turns, and it stays until the next one with its `id`. */
  busy?: boolean;
  /** A button in it, such as `{ label: 'Undo', onClick: undo }`. The toast then stays until it is closed. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in seconds. */
  seconds?: number;
};

/** Says that something is done: `toast('The order is archived.')`. */
export type ShowToast = (text: ReactNode, options?: ToastOptions) => void;

export const ToastContext = /* @__PURE__ */ createContext<ShowToast | undefined>(undefined);

/** What shows a toast. It needs a `Toasts` around it. */
export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (show === undefined) throw new Error('useToast needs <Toasts> around the app');
  return show;
}
