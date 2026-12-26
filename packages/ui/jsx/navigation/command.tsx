/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useId, useState } from '#jsx';

import { LoadLine } from '../feedback/loadParts';
import { loadState, type LoadProps } from '../feedback/loadState';
import { TextField } from '../forms/field';
import { inputOf, type FieldEvent } from '../forms/input';
import { Options } from '../forms/options';
import { VisuallyHidden } from '../layout/layout';
import { Dialog } from '../overlays/dialog';
import {
  ARROWS,
  isComposing,
  matching,
  moved,
  takeKey,
  type ListItem,
  type ListKeyEvent,
} from '../select/listNav';
import { optionId } from '../select/optionId';
import { Kbd } from '../text/kbd';
import { enCommon } from '../words/wordsCommon';

import s from './command.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type Command = ListItem & {
  onRun: () => void;
  /** Its shortcut, written for the platform. */
  keys?: string;
};

export type CommandPaletteProps = LoadProps & {
  /** What the `opens` of a `Button` names. An app that keeps `open` needs none. */
  id?: string;
  /** Whether it is open, where the app keeps that: for a shortcut, such as Ctrl K. As in `Dialog`. */
  open?: boolean | undefined;
  /** It was closed: by Escape, or by running a command. */
  onClose?: (() => void) | undefined;
  /** `Commands` */
  title: string;
  /** The name of the field, also shown in it: `Find a command`. */
  searchLabel: string;
  commands: readonly Command[];
  /** What is said, and shown when there is none. */
  countText?: (count: number) => string;
};

const shortcut = ({ keys }: Command) => (keys === undefined ? null : <Kbd>{keys}</Kbd>);

/** Everything the app can do, by name: type some letters, press Enter. */
export function CommandPalette({
  id: given,
  open,
  onClose,
  title,
  searchLabel,
  commands,
  countText,
  ...load
}: CommandPaletteProps) {
  const words = useWords();
  const countOf = countText ?? words.found;
  const state = loadState(words, load);
  const ownId = useId();
  const id = given ?? ownId;
  const listId = useId();
  const [text, setText] = useState('');
  const [active, setActive] = useState<string | undefined>(undefined);
  const shown = matching(commands, text);
  // The best one is ready for Enter
  const at = active ?? moved(shown, undefined, 'first');
  const empty = (): void => {
    setText('');
    setActive(undefined);
  };
  // `onClose` is not called when the app closes it
  useEffect(() => {
    if (open === false) empty();
  }, [open]);
  const run = (command: Command): void => {
    const dialog = document.querySelector(`#${CSS.escape(id)}`);
    if (dialog instanceof HTMLDialogElement) dialog.close();
    command.onRun();
  };
  const onKeyDown = (e: ListKeyEvent): void => {
    if (isComposing(e)) return;
    const move = ARROWS[e.key];
    if (move !== undefined) setActive(moved(shown, at, move));
    else if (e.key === 'Enter') {
      const command = shown.find((item) => item.id === at);
      if (command !== undefined) run(command);
      // Nothing to run and an error showing: the way to try again without a mouse
      else if (state.isFailed) load.onRetry?.();
    } else return;
    takeKey(e);
  };
  return (
    <Dialog
      id={id}
      open={open}
      title={title}
      wide
      className={s['palette']}
      onClose={() => {
        empty();
        onClose?.();
      }}
    >
      <TextField
        className={s['field']}
        role="combobox"
        aria-label={searchLabel}
        placeholder={searchLabel}
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={optionId(listId, shown, at)}
        autoComplete="off"
        value={text}
        onInput={(e: FieldEvent) => {
          setText(inputOf(e)?.value ?? '');
          setActive(undefined);
        }}
        onKeyDown={onKeyDown}
      />
      <Options
        id={listId}
        className={s['list']}
        aria-label={title}
        aria-busy={state.busy}
        items={shown}
        active={at}
        selected={[]}
        onChoose={run}
        after={shortcut}
      />
      <LoadLine state={state} onRetry={load.onRetry} />
      {shown.length === 0 && state.said === null ? (
        <div className={s['none']} aria-hidden="true">
          {countOf(0)}
        </div>
      ) : null}
      <VisuallyHidden status>
        {state.said ?? (text === '' ? null : countOf(shown.length))}
      </VisuallyHidden>
    </Dialog>
  );
}
