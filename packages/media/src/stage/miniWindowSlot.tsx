/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useRef, type ReactNode } from '#jsx';
import { cx } from '#ui/internal';

import { useMiniWindowStore, useSnapshot } from './miniWindow';
import { enMedia } from '../pictures/wordsMedia';

import s from './miniWindow.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMedia);

export type MiniWindowSlotProps = {
  /** The `name` of the content whose place this is. */
  name: string;
  /** The shape of the place, as `16 / 9`. */
  ratio?: number | string | undefined;
  /** What is here while that content is not shown: a button that starts it. */
  children?: ReactNode;
  className?: string | undefined;
};

/**
 * The place on the page of what `useMiniWindow` shows. While half of it is on the screen the content sits
 * here. Scrolled away, or on another page, the content goes on in the corner.
 */
export function MiniWindowSlot({
  name,
  ratio = '16 / 9',
  children,
  className,
}: MiniWindowSlotProps) {
  const words = useWords();
  const store = useMiniWindowStore();
  const { shown, docked } = useSnapshot(store);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current !== null) store.place(name, ref.current);
    return () => store.place(name, undefined);
  }, [name, store]);
  const here = shown?.name === name;
  // The button in here gives way to another, when the content starts and when it is closed
  const wasInRef = useRef(false);
  const wasHereRef = useRef(here);
  useEffect(() => {
    if (wasHereRef.current === here) return;
    wasHereRef.current = here;
    const isOurs = wasInRef.current || (!here && store.returns);
    wasInRef.current = false;
    Object.assign(store, { returns: false });
    if (isOurs && document.activeElement === document.body)
      ref.current?.querySelector<HTMLElement>('button, a[href]')?.focus({ preventScroll: true });
  }, [here, store]);
  return (
    <div
      ref={ref}
      onFocusCapture={() => {
        wasInRef.current = true;
      }}
      onBlurCapture={(e: { relatedTarget: EventTarget | null }) => {
        // Without a next one, it may be because the button went away
        if (e.relatedTarget !== null) wasInRef.current = false;
      }}
      className={cx(s['slot'], here && s['is-anchor'], className)}
      style={{ aspectRatio: String(ratio) }}
    >
      {here ? (
        <button
          type="button"
          className={cx(s['jump'], docked && s['is-shown'])}
          onClick={() => store.box?.focus()}
        >
          {docked ? words.inSmallWindow(shown.title) : words.goTo(shown.title)}
        </button>
      ) : (
        children
      )}
    </div>
  );
}
