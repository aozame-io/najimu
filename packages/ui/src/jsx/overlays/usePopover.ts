import { useEffect, useRef, useState } from '#jsx';

import { holdPopover } from './popup';

const FIRST = ':is(a[href], button, input, select, textarea, [tabindex="0"]):not(:disabled)';

/** For one that the app can open and close too. */
type ByApp = { open?: boolean | undefined; onOpenChange?: ((open: boolean) => void) | undefined };

/**
 * For a `popover` that the browser opens, beside the element before it. Draw what is in it only when it
 * `wasOpen`: a page can have hundreds of them, and most stay closed.
 */
export function usePopover(align: 'start' | 'center' | 'end', { open, onOpenChange }: ByApp = {}) {
  const ref = useRef<HTMLDivElement>(null);
  /** It is on the screen: what is in it can have the focus. */
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
  /** What the app knows of it: it is only told what it did not do. */
  const knownRef = useRef(false);
  const toldRef = useRef(onOpenChange);
  useEffect(() => {
    toldRef.current = onOpenChange;
  }, [onOpenChange]);
  useEffect(() => {
    const panel = ref.current;
    if (panel === null) return undefined;
    // Before the browser shows it, else it would be empty for a moment
    const opens = (e: Event): void => {
      if ('newState' in e && e.newState === 'open') setWasOpen(true);
    };
    panel.addEventListener('beforetoggle', opens);
    const letGo = holdPopover(panel, align, (now) => {
      setIsOpen(now);
      // For a browser without the event before
      if (now) setWasOpen(true);
      if (knownRef.current === now) return;
      knownRef.current = now;
      toldRef.current?.(now);
    });
    return () => {
      panel.removeEventListener('beforetoggle', opens);
      letGo();
    };
  }, [align]);
  useEffect(() => {
    const panel = ref.current;
    if (panel === null || open === undefined || panel.matches(':popover-open') === open) return;
    // Before the event for it, which comes soon after
    knownRef.current = open;
    if (open) {
      panel.showPopover();
      if (!panel.contains(document.activeElement)) panel.querySelector<HTMLElement>(FIRST)?.focus();
    } else panel.hidePopover();
  }, [open]);
  return { ref, isOpen, wasOpen: wasOpen || open === true };
}
