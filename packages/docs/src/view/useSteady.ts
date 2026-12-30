/** The row of the search that Enter opens, while the pages with a similar meaning come above the others. */
import { isComposing } from '@najimu/ui/preact/internal';
import { useEffect, useState } from 'preact/hooks';

/** So long after the rows have moved, a press may still be for what was there before. */
const GUARD = 400;

/** Keeps a press from reaching a row. */
function stopClick(event: MouseEvent): void {
  if (!(event.target instanceof Element) || event.target.closest('[role=option]') === null) return;
  event.preventDefault();
  event.stopPropagation();
}

function stopEnter(event: KeyboardEvent): void {
  if (event.key !== 'Enter' || isComposing(event)) return;
  event.preventDefault();
  event.stopPropagation();
}

type Rows = {
  text: string;
  hasAbove: boolean;
  isSlow: boolean;
  isLate: boolean;
  first: string | undefined;
};
type Last = {
  text: string;
  hasAbove: boolean;
  hasMoved: boolean;
  /** Whether another row is chosen than the one the reader has seen as chosen. */
  isSwapped: boolean;
  kept: string | undefined;
};

/**
 * The row that stays chosen when others come late above it while the text is the same: the one that was `first`. Else those
 * that come are chosen themselves. Either way no row can be pressed for a moment, as a finger may be on its way to one that
 * has just moved. Where the reader had already seen another one chosen, the same goes for Enter.
 */
export function useSteady({ text, hasAbove, isSlow, isLate, first }: Rows): string | undefined {
  const [last, setLast] = useState<Last>({
    text,
    hasAbove,
    hasMoved: false,
    isSwapped: false,
    kept: undefined,
  });
  const isSame = last.text === text && last.hasAbove === hasAbove;
  const hasMoved = last.text === text && hasAbove && !last.hasAbove;
  const now = isSame
    ? last
    : {
        text,
        hasAbove,
        hasMoved,
        isSwapped: hasMoved && isSlow && !isLate,
        kept: hasMoved && isLate ? first : undefined,
      };
  // While drawing, so that no frame shows another choice
  if (!isSame) setLast(now);
  useEffect(() => {
    if (!now.hasMoved) return undefined;
    addEventListener('click', stopClick, { capture: true });
    if (now.isSwapped) addEventListener('keydown', stopEnter, { capture: true });
    const end = (): void => {
      removeEventListener('click', stopClick, { capture: true });
      removeEventListener('keydown', stopEnter, { capture: true });
    };
    const timer = setTimeout(end, GUARD);
    return () => {
      clearTimeout(timer);
      end();
    };
  }, [now.hasMoved, now.isSwapped, text]);
  return now.kept;
}
