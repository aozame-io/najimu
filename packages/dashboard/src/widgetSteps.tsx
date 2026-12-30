/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { RedoIcon, UndoIcon } from '#icons';
import { IconButton } from '#ui';
import { enActions } from '#ui/internal';

import type { Steps } from './useUndo';

import s from './widgetDashboard.module.css';

const useWords = /* @__PURE__ */ wordsOf(enActions);

/** The two buttons. One that has nothing to do stays where it is, and keeps the focus. */
export function WidgetSteps({ undo, redo }: Steps) {
  const words = useWords();
  return (
    <>
      <IconButton
        className={s['step']}
        icon={<UndoIcon />}
        label={words.undo}
        aria-disabled={undo === undefined ? 'true' : undefined}
        onClick={undo}
      />
      <IconButton
        className={s['step']}
        icon={<RedoIcon />}
        label={words.redo}
        aria-disabled={redo === undefined ? 'true' : undefined}
        onClick={redo}
      />
    </>
  );
}
