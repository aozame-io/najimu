/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CopyButton } from '#ui';

import { copiedCells, isTooLargeToCopy, type SheetArea } from './sheetNav';
import { enViewers } from '../viewers/wordsViewers';

const useWords = /* @__PURE__ */ wordsOf(enViewers);

type SheetCopyProps = {
  /** What is chosen. */
  area: SheetArea | undefined;
  text: (row: number, column: number) => string;
};

/** The button that copies what is chosen in a `SheetView`, or why it cannot be copied. */
export function SheetCopy({ area, text }: SheetCopyProps) {
  const words = useWords();
  const isTooLarge = area !== undefined && isTooLargeToCopy(area);
  return (
    <>
      {area === undefined || isTooLarge ? null : (
        <CopyButton text={() => copiedCells(area, text)} />
      )}
      <span role="status">{isTooLarge ? words.tooManyCells : null}</span>
    </>
  );
}
