/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';

import type { DragChoices, DragStep } from '../../drag/index';
import { MenuItem, MenuSeparator } from '../overlays/menu';
import { enActions } from '../words/wordsActions';
import { enDrag } from './wordsDrag';

const useWords = /* @__PURE__ */ wordsOf(enActions, enDrag);

/** The rows of a menu with all places that an item can go to. Not exported. */
export function DragMenu({ choices, go }: { choices: DragChoices; go: (step: DragStep) => void }) {
  const words = useWords();
  const { previous, next, inRows, others, newWindow } = choices;
  const [earlier, later] = inRows
    ? [words.moveEarlier, words.moveLater]
    : [words.moveUp, words.moveDown];
  const hasOthers = others.length > 0 || newWindow;
  return (
    <>
      {previous ? <MenuItem title={earlier} onClick={() => go('previous')} /> : null}
      {next ? <MenuItem title={later} onClick={() => go('next')} /> : null}
      {(previous || next) && hasOthers ? <MenuSeparator /> : null}
      {others.map(({ id, label }) => (
        <MenuItem key={id} title={words.moveTo(label)} onClick={() => go({ to: id })} />
      ))}
      {newWindow ? (
        <MenuItem title={words.moveTo(words.newWindow)} onClick={() => go('newWindow')} />
      ) : null}
    </>
  );
}
