/** The list and the settings beside the dashboard at once can leave it too little room. */
import { useLayoutEffect, useRef } from '#jsx';

import type { ElementRef } from './gridOnPage';

type List = { isOpen: boolean; setOpen: (isOpen: boolean) => void };

/**
 * Closes the list when the settings open and the dashboard would have to be scrolled to the side, and
 * opens it again with them gone. Who opens it meanwhile has both.
 */
export function useTuckedList(
  stageRef: ElementRef,
  hasSettings: boolean,
  isNarrow: boolean,
  { isOpen, setOpen }: List,
): void {
  const isTuckedRef = useRef(false);
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (hasSettings) {
      if (isNarrow || !isOpen || stage === null || stage.scrollWidth <= stage.clientWidth + 1)
        return;
      isTuckedRef.current = true;
      setOpen(false);
      return;
    }
    if (isTuckedRef.current && !isNarrow) setOpen(true);
    isTuckedRef.current = false;
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- only when the settings come and go: what the user opens after that stays open
  }, [hasSettings]);
}
