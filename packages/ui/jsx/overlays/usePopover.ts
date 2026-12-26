import { useEffect, useRef, useState } from '#jsx';

import { holdPopover } from './popup';

/**
 * For a `popover` that the browser opens, beside the element before it. Draw what is in it only when it
 * `wasOpen`: a page can have hundreds of them, and most stay closed.
 */
export function usePopover(align: 'start' | 'center' | 'end') {
  const ref = useRef<HTMLDivElement>(null);
  /** It is on the screen: what is in it can have the focus. */
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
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
    });
    return () => {
      panel.removeEventListener('beforetoggle', opens);
      letGo();
    };
  }, [align]);
  return { ref, isOpen, wasOpen };
}
