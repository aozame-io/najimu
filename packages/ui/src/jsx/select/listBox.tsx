/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useId, useRef, useState, type ReactNode } from '#jsx';

import { LoadLine } from '../feedback/loadParts';
import { loadState, type LoadProps } from '../feedback/loadState';
import { FormValue } from '../forms/formValue';
import { Options } from '../forms/options';
import { VisuallyHidden } from '../layout/layout';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { useOwn } from '../lib/useOwn';
import { enCommon } from '../words/wordsCommon';
import {
  LIST_MOVES,
  moved,
  startingWith,
  takeKey,
  type ListItem,
  type ListKeyEvent,
} from './listNav';
import { optionId } from './optionId';
import { createTyped } from './typed';

import s from './listBox.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

const NONE: readonly string[] = [];

/** One id, several, or none, as a list. */
const listOf = (value: string | readonly string[] | undefined): readonly string[] => {
  if (value === undefined || value === '') return NONE;
  return typeof value === 'string' ? [value] : value;
};

type OneProps = {
  /** Any number of them. Else choosing one lets the other go. */
  multiple?: false;
  /** The id of what is chosen, and with `multiple` a list of ids. Left out, the list keeps it itself. */
  value?: string | undefined;
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: string | undefined;
  /** Called with what is chosen now: an id, and with `multiple` a list of ids. */
  onChange?: ((value: string) => void) | undefined;
};

type SeveralProps = {
  /** Any number of them. Else choosing one lets the other go. */
  multiple: true;
  /** The id of what is chosen, and with `multiple` a list of ids. Left out, the list keeps it itself. */
  value?: readonly string[] | undefined;
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: readonly string[] | undefined;
  /** Called with what is chosen now: an id, and with `multiple` a list of ids. */
  onChange?: ((value: string[]) => void) | undefined;
};

export type ListBoxProps = LoadProps &
  FieldFocus & {
    /** What is chosen, for screen readers. */
    label: string;
    /** What can be chosen, in this order. */
    items: readonly ListItem[];
    /** Its name in a form that is sent. */
    name?: string;
    /** What shows when there is no item, and nothing is loading or failed: `No members yet`. */
    empty?: ReactNode;
  } & (OneProps | SeveralProps);

/**
 * A list to choose from that is always open. The arrows, Home, End and letters go through it, Space
 * or Enter chooses. For a few plain ones use `Choices`, for a closed one `RichSelect`.
 */
export function ListBox(props: ListBoxProps) {
  const { label, items, multiple = false, name } = props;
  const own = useOwn<readonly string[]>(
    {
      ...('value' in props ? { value: listOf(props.value) } : {}),
      defaultValue: listOf(props.defaultValue),
    },
    NONE,
  );
  const { value, ref } = own;
  const change = (next: string[]): void => {
    own.change(next);
    if (props.multiple === true) props.onChange?.(next);
    else if (next[0] !== undefined) props.onChange?.(next[0]);
  };
  useFieldFocus(props, ref);
  const id = useId();
  const state = loadState(useWords(), props);
  const isEmpty = items.length === 0 && state.said === null && props.empty !== undefined;
  const [active, setActive] = useState<string | undefined>(undefined);
  const typed = useRef(createTyped());
  const choose = (item: string): void => {
    if (!multiple) change([item]);
    else if (value.includes(item)) change(value.filter((other) => other !== item));
    else change([...value, item]);
  };
  const onKeyDown = (e: ListKeyEvent): void => {
    if (multiple && (e.ctrlKey || e.metaKey) && e.key === 'a') {
      takeKey(e);
      const on = items.filter((item) => item.disabled !== true).map((item) => item.id);
      change(on.every((item) => value.includes(item)) ? [] : on);
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const move = LIST_MOVES[e.key];
    if (move !== undefined) setActive(moved(items, active, move));
    else if (e.key === ' ' || e.key === 'Enter') {
      if (active !== undefined) choose(active);
    } else if (e.key.length === 1) {
      setActive(startingWith(items, active, typed.current.add(e.key)) ?? active);
    } else return;
    takeKey(e);
  };
  return (
    <>
      <FormValue name={name} value={value} />
      <div ref={ref} {...dataOf(props)} className={s['list-box']}>
        <Options
          id={id}
          className={s['list']}
          aria-busy={state.busy}
          aria-label={label}
          aria-multiselectable={multiple ? 'true' : undefined}
          aria-activedescendant={optionId(id, items, active)}
          tabIndex={0}
          items={items}
          active={active}
          selected={value}
          onChoose={(item) => {
            setActive(item.id);
            choose(item.id);
          }}
          onFocus={() => {
            if (active === undefined) setActive(value[0] ?? moved(items, undefined, 'first'));
          }}
          onKeyDown={onKeyDown}
        />
        <LoadLine state={state} onRetry={props.onRetry} block={items.length === 0} />
        {isEmpty ? <div className={s['empty']}>{props.empty}</div> : null}
        <VisuallyHidden status>{state.said}</VisuallyHidden>
      </div>
    </>
  );
}
