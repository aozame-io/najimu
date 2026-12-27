import { useId, useState } from '#jsx';

import { inputOf, type FieldEvent } from '../forms/input';
import { ariaBool } from '../lib/aria';
import { useOpened } from '../overlays/useOpened';
import {
  ARROWS,
  isComposing,
  matching,
  moved,
  plain,
  takeKey,
  type ListItem,
  type ListKeyEvent,
} from './listNav';
import { optionId } from './optionId';

type ComboOptions<T extends ListItem> = {
  items: readonly T[];
  /** Finds the items elsewhere. Then `items` are shown as they are. */
  onSearch?: ((text: string) => void) | undefined;
  /** `adding`: it was typed, so one that is chosen already stays. */
  onChoose: (item: T, adding: boolean) => void;
  /** Makes an item of words that are not in the list, where it can. */
  onCreate?: ((text: string) => T | undefined) | undefined;
  /** The line that does it. Read only with `onCreate`. */
  newLine: (text: string) => Omit<ListItem, 'id'>;
  /** It is not known yet what there is, or no more can be chosen. */
  noCreate?: boolean;
  /** What is chosen, which `items` may not have. */
  chosen?: readonly T[];
  /** Enter while nothing is under the arrows: the way to try again without a mouse. */
  onNone?: (() => void) | undefined;
  /**
   * Stays open for the next one after Enter. A press closes it: the list lies over what is below the
   * field, such as the button that goes on, and only the keys get there past it.
   */
  keepOpen?: boolean;
  onEmptied?: () => void;
  /** Backspace in an empty field. */
  onBack?: () => void;
};

/** The `id` of the line that makes a new item. No app has it. */
const NEW = '\u0000new';

/**
 * A text field that finds items of a list, as the ARIA Authoring Practices describe a combobox: the
 * focus stays in the field, and `aria-activedescendant` says where the arrows are in the list.
 */
export function useCombo<T extends ListItem>(o: ComboOptions<T>) {
  const listId = useId();
  /** What is typed. Undefined: nothing since the last choice. */
  const [text, setText] = useState<string | undefined>(undefined);
  const { open, setOpen, wasOpen } = useOpened();
  const [active, setActive] = useState<string | undefined>(undefined);

  const shown = text === undefined || o.onSearch !== undefined ? o.items : matching(o.items, text);
  const typed = o.onCreate === undefined ? '' : (text ?? '').trim();
  const isTyped = (item: T): boolean => plain(item.title) === plain(typed);
  const canCreate =
    typed !== '' && o.noCreate !== true && ![...shown, ...(o.chosen ?? [])].some(isTyped);
  const line = canCreate ? { ...o.newLine(typed), id: NEW } : undefined;
  const listed: readonly ListItem[] = line === undefined ? shown : [...shown, line];
  const close = (): void => {
    setOpen(false);
    setText(undefined);
    setActive(undefined);
  };
  const next = (at: string | undefined): void => {
    if (o.keepOpen === true) {
      setText(undefined);
      setActive(at);
      if (text !== undefined) o.onSearch?.('');
    } else close();
  };
  const choose = (item: T, adding = false): void => {
    o.onChoose(item, adding);
    next(item.id);
  };
  const create = (): void => {
    const made = o.onCreate?.(typed);
    if (made === undefined) next(undefined);
    else choose(made, true);
  };
  const chooseListed = ({ id }: ListItem): void => {
    const item = shown.find((one) => one.id === id);
    if (item !== undefined) choose(item);
    else if (canCreate) create();
  };
  const press = (item: ListItem): void => {
    chooseListed(item);
    setOpen(false);
  };
  /** Enter after the words of a new item, with nothing under the arrows. */
  const takeTyped = (): void => {
    const known = shown.find(isTyped);
    if (canCreate) create();
    else if (known !== undefined && known.disabled !== true) choose(known, true);
    else if (o.chosen?.some(isTyped) === true) next(undefined);
  };
  const onKeyDown = (e: ListKeyEvent & FieldEvent): void => {
    if (isComposing(e) || e.ctrlKey || e.metaKey) return;
    const move = ARROWS[e.key];
    if (move !== undefined) {
      setOpen(true);
      if (open) setActive(moved(listed, active, move));
      else setActive(moved(listed, undefined, move === 'next' ? 'first' : 'last'));
      takeKey(e);
    } else if (e.key === 'Enter' && open) {
      const item = listed.find(({ id }) => id === active);
      if (item === undefined && o.onNone === undefined && typed === '') return;
      if (item === undefined) (o.onNone ?? takeTyped)();
      else chooseListed(item);
      takeKey(e);
    } else if (e.key === 'Escape' && open) {
      close();
      takeKey(e);
    } else if (e.key === 'Backspace' && inputOf(e)?.value === '') o.onBack?.();
  };
  return {
    text,
    open,
    close,
    shown,
    /** What the line for a new item says, while there is one. */
    createLabel: line?.title,
    toggle: () => (open ? close() : setOpen(true)),
    list: { id: listId, items: wasOpen ? listed : [], active, onChoose: press },
    input: {
      role: 'combobox',
      autoComplete: 'off',
      'aria-autocomplete': 'list',
      'aria-expanded': ariaBool(open),
      'aria-controls': listId,
      'aria-activedescendant': open ? optionId(listId, listed, active) : undefined,
      onClick: () => setOpen(true),
      onBlur: close,
      onKeyDown,
      onInput: (e: FieldEvent) => {
        const value = inputOf(e)?.value ?? '';
        setText(value);
        setOpen(true);
        setActive(undefined);
        if (value === '') o.onEmptied?.();
        o.onSearch?.(value);
      },
    },
  } as const;
}
