/** What happens to a widget once the page shows what was asked for: it gets the focus, or comes into sight. */
import { useEffect, useRef, useState } from '#jsx';
import { motionMs } from '#ui/internal';

import { handleOf, widgetOf, type ElementRef } from './gridOnPage';

/** For how long one sees which one is new, in ms. */
const NEW_FOR = 2000;

type Arrival = { id: string; isFocused: boolean; isShown: boolean };

/** `places` changes with the page: only then a new widget is there. */
export function useArrival(rootRef: ElementRef, places: string) {
  const nextRef = useRef<Arrival | undefined>(undefined);
  const [arrived, setArrived] = useState<string | undefined>(undefined);
  useEffect(() => {
    const { current: root } = rootRef;
    const { current: next } = nextRef;
    if (root === null || next === undefined) return;
    nextRef.current = undefined;
    const { id, isFocused, isShown } = next;
    if (isFocused) (handleOf(root, id) ?? root).focus({ preventScroll: isShown });
    if (!isShown) return;
    widgetOf(root, id)?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: motionMs(root, 'slow') > 0 ? 'smooth' : 'auto',
    });
  }, [rootRef, places]);
  useEffect(() => {
    if (arrived === undefined) return undefined;
    const timer = setTimeout(() => setArrived(undefined), NEW_FOR);
    return () => clearTimeout(timer);
  }, [arrived]);
  return {
    /** The one that came last. Its edge has a color for a moment. */
    arrived,
    focusOn: (id: string): void => {
      nextRef.current = { id, isFocused: true, isShown: false };
    },
    show: (id: string, isFocused: boolean): void => {
      nextRef.current = { id, isFocused, isShown: true };
      setArrived(id);
    },
  };
}
