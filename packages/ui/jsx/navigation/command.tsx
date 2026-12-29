/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CloseIcon } from '#icons';
import { useEffect, useId, useLayoutEffect, useRef, useState } from '#jsx';

import { IconButton } from '../buttons/button';
import { LoadLine } from '../feedback/loadParts';
import { loadState, type LoadProps } from '../feedback/loadState';
import { TextField } from '../forms/field';
import { inputOf, type FieldEvent } from '../forms/input';
import { Options } from '../forms/options';
import { VisuallyHidden } from '../layout/layout';
import { closeQuietly } from '../overlays/closeQuietly';
import { Dialog } from '../overlays/dialog';
import { onPressBeside } from '../overlays/pressBeside';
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
  /** It was closed: by Escape, by a press beside it, or by running a command. */
  onClose?: (() => void) | undefined;
  /** `Commands` */
  title: string;
  /** The name of the field, also shown in it: `Find a command`. */
  searchLabel: string;
  /** What there is to run. With `onSearch`, what was found for the words so far. */
  commands: readonly Command[];
  /**
   * Finds the commands elsewhere, such as on a server. Called for each change of the words, and with
   * none when it closes.
   */
  onSearch?: ((text: string) => void) | undefined;
  /**
   * The id of the command that Enter runs until the arrows are used, else the first. For commands that come late above the
   * others: with the one that was first here, the choice stays where it is.
   */
  ready?: string | undefined;
  /** What is said, and shown when there is none. */
  countText?: (count: number) => string;
};

const shortcut = ({ keys }: Command) => (keys === undefined ? null : <Kbd>{keys}</Kbd>);

/** Everything the app can do, by name: type some letters, press Enter. Escape and a press beside it close it. */
export function CommandPalette({
  id: given,
  open,
  onClose,
  title,
  searchLabel,
  commands,
  onSearch,
  ready,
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
  const shown = onSearch === undefined ? matching(commands, text) : commands;
  // The best one is ready for Enter
  const best = shown.some(({ id: each }) => each === ready) ? ready : undefined;
  const at = active ?? best ?? moved(shown, undefined, 'first');
  const empty = (): void => {
    if (text !== '') onSearch?.('');
    setText('');
    setActive(undefined);
  };
  // `onClose` is not called when the app closes it
  const emptyRef = useRef(empty);
  useEffect(() => {
    emptyRef.current = empty;
  });
  useEffect(() => {
    if (open === false) emptyRef.current();
  }, [open]);
  const dialogOf = (): HTMLDialogElement | null =>
    document.querySelector<HTMLDialogElement>(`dialog#${CSS.escape(id)}`);
  const run = (command: Command): void => {
    dialogOf()?.close();
    command.onRun();
  };
  const closed = (): void => {
    empty();
    onClose?.();
  };
  const leave = (): void => {
    // The `close` event of the browser comes a little later. The shortcut can be pressed again by then
    const dialog = dialogOf();
    if (dialog !== null) closeQuietly(dialog);
    closed();
  };
  const leaveRef = useRef(leave);
  useEffect(() => {
    leaveRef.current = leave;
  });
  // A phone has no Escape
  useLayoutEffect(() => {
    const dialog = document.querySelector<HTMLDialogElement>(`dialog#${CSS.escape(id)}`);
    return dialog === null
      ? undefined
      : onPressBeside(dialog, () => {
          leaveRef.current();
        });
  }, [id]);
  const onKeyDown = (e: ListKeyEvent): void => {
    if (isComposing(e)) return;
    const move = ARROWS[e.key];
    if (move !== undefined) setActive(moved(shown, at, move));
    else if (e.key === 'Enter') {
      const command = shown.find((item) => item.id === at);
      if (command !== undefined) run(command);
      // Nothing to run and an error showing: the way to try again without a mouse
      else if (state.isFailed) load.onRetry?.();
    } else if (e.key === 'Escape') leave();
    else return;
    takeKey(e);
  };
  return (
    <Dialog id={id} open={open} title={title} wide className={s['palette']} onClose={closed}>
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
          const typed = inputOf(e)?.value ?? '';
          setText(typed);
          setActive(undefined);
          onSearch?.(typed);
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
      {/* Last, so that the field has the focus. Only seen where a finger is the pointer: a keyboard has Escape */}
      <span className={s['close']}>
        <IconButton size="s" icon={<CloseIcon />} label={words.close} onClick={leave} />
      </span>
    </Dialog>
  );
}
