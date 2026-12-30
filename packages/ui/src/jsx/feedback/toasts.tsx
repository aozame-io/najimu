/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useMemo, useRef, useState, type ReactNode } from '#jsx';

import { leave } from '../../shared/motion';
import { Button } from '../buttons/button';
import { useGlide } from '../lists/useGlide';
import { AREA } from './noticeArea';
import { giveFocusBack } from './noticeFocus';
import { TimedToast } from './toast';
import { ToastContext, type ShowToast, type ToastOptions } from './useToast';

type Shown = Omit<ToastOptions, 'id'> & {
  id: number;
  /** What the app calls it. */
  name: string | undefined;
  text: ReactNode;
  /** How often it got other words. */
  turn: number;
};

/** The list with one more, or with one changed in its place where the app names one that is there. */
function withToast(
  { last, shown }: List,
  text: ReactNode,
  { id: name, ...options }: ToastOptions,
): List {
  const old = name === undefined ? undefined : shown.find((one) => one.name === name);
  if (old === undefined)
    return { last: last + 1, shown: [...shown, { ...options, id: last + 1, name, text, turn: 0 }] };
  const next = { ...options, id: old.id, name, text, turn: old.turn + 1 };
  return { last, shown: shown.map((one) => (one === old ? next : one)) };
}
type List = { last: number; shown: readonly Shown[] };

/** How long after a dialog closes a toast shows, in milliseconds. */
const AFTER_DIALOG = 300;

/**
 * The modal dialog that is open now. All behind it is inert: screen readers do not read what appears
 * there, and its buttons cannot be pressed.
 */
function openModal(): Element | null {
  return document.querySelector('dialog:modal');
}

/**
 * Runs it once no modal dialog is open: at once, or a moment after the last one closed. It watches the
 * dialog, and not its `close` event: an app that closes it with `open` never gets that event (see
 * `closeQuietly`), and one that is taken off the page open says nothing either.
 */
function afterModals(run: () => void): void {
  const modal = openModal();
  if (modal === null) {
    run();
    return;
  }
  const watch = new MutationObserver(() => {
    if (modal.isConnected && modal.hasAttribute('open')) return;
    watch.disconnect();
    setTimeout(() => afterModals(run), AFTER_DIALOG);
  });
  watch.observe(modal, { attributes: true, attributeFilter: ['open'] });
  watch.observe(document, { childList: true, subtree: true });
}

/** Shows what `useToast` says, for all that is in it. Once in the app, inside `UiProvider`. */
export function Toasts({ children }: { children?: ReactNode }) {
  const [state, setState] = useState<List>({
    last: 0,
    shown: [],
  });
  const areaRef = useRef<HTMLDivElement>(null);
  const hold = useGlide(areaRef, state.shown.map(({ id }) => id).join(' '));
  // The same function always, so that showing a toast draws nothing else again
  const show = useMemo(
    (): ShowToast => (text, options) => {
      const add = (): void => {
        hold();
        setState((list) => withToast(list, text, options ?? {}));
      };
      // The button that confirms in a dialog runs its `onClick` before the dialog closes. A toast
      // shown then would be behind the dialog, so it waits until the dialog is closed, and a moment
      // more: a screen reader has to see the page again first, to notice that something appears
      afterModals(add);
    },
    [hold],
  );
  /** Closes it, if it still says what it said when that was asked for. */
  const close = (id: number, turn: number): void => {
    hold();
    setState(({ last, shown }) => ({
      last,
      shown: shown.filter((one) => one.id !== id || one.turn !== turn),
    }));
  };
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div {...AREA} ref={areaRef}>
        {state.shown.map(({ id, text, tone = 'neutral', title, busy, action, seconds, turn }) => (
          <TimedToast
            key={id}
            tone={tone}
            title={title}
            turn={turn}
            {...(busy === undefined ? {} : { busy })}
            onClose={() => close(id, turn)}
            {...(seconds === undefined ? {} : { seconds })}
            {...(action === undefined
              ? {}
              : {
                  actions: (
                    <Button
                      onClick={(e: { currentTarget: EventTarget | null }) => {
                        const { currentTarget } = e;
                        giveFocusBack(currentTarget);
                        action.onPress();
                        const toast =
                          currentTarget instanceof Element
                            ? currentTarget.closest<HTMLElement>('[data-toast]')
                            : null;
                        leave(toast, () => close(id, turn));
                      }}
                    >
                      {action.label}
                    </Button>
                  ),
                })}
          >
            {text}
          </TimedToast>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
