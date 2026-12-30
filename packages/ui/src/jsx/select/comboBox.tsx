/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronDownIcon, PlusIcon } from '#icons';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import { LoadLine } from '../feedback/loadParts';
import { loadState, retryOf, type LoadProps } from '../feedback/loadState';
import { TextField } from '../forms/field';
import { FormValue } from '../forms/formValue';
import { Options } from '../forms/options';
import { VisuallyHidden } from '../layout/layout';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { keepFocus, MANUAL, showBeside } from '../overlays/popup';
import { enCommon } from '../words/wordsCommon';
import { enField } from '../words/wordsField';
import type { ListItem } from './listNav';
import { Tags } from './tags';
import { useCombo } from './useCombo';

import m from '../../shared/motion.module.css';
import s from '../forms/choose.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enField);

type FieldProps<T extends ListItem> = LookProps &
  FieldFocus &
  LoadProps & {
    /** Given by a `FormField`. */
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string | undefined;
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    /** Its name in a form that is sent, with the `id` of what is chosen. */
    name?: string;
    /** What there is to choose. With `onSearch`, what was found for the words so far. */
    items: readonly T[];
    /** Finds the items elsewhere, such as on a server. Called for each change of the words. */
    onSearch?: (text: string) => void;
    /**
     * Lets people add what is not in the list, such as a new tag: `(text) => ({ id: text, title: text })`.
     * What it gives back is chosen. Give back nothing where the app adds it itself, later.
     */
    onCreate?: ((text: string) => T | undefined) | undefined;
    /** What is said, and shown when there is none: `(count) => count === 0 ? 'No results' : ...`. */
    countText?: (count: number) => string;
    /** The name of the button that opens the list: `Show the list`. */
    openLabel?: string;
  };

/** The field with its list, for both of the components below. */
function Field<T extends ListItem>(
  props: FieldProps<T> & {
    combo: ReturnType<typeof useCombo<T>>;
    value: string;
    selected: readonly string[];
    multiple?: boolean;
    /** Why no more can be chosen. */
    full?: string | undefined;
    outer: { current: HTMLSpanElement | null };
    children?: ReactNode;
  },
) {
  const words = useWords();
  const { combo, value, selected, outer, children } = props;
  const { countText = words.found, openLabel = words.openList } = props;
  const { id, invalid = false, required = false, disabled = false, placeholder = '' } = props;
  // The words to search for are not what is asked for: with something chosen, none is missing
  const isMissing = required && selected.length === 0;
  const { size, accent, className, style } = props;
  const field = useRef<HTMLSpanElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { open } = combo;
  useFieldFocus(props, outer);
  useEffect(() => (open ? showBeside(popup.current, field.current) : undefined), [open]);
  // The list has the name of the field. Without `aria-label` that is a `<label>` of the page, such
  // as the one of a `FormField`, which only the page knows
  const ownLabel = props['aria-label'];
  const [labelOf, setLabelOf] = useState<{ id?: string; text?: string }>({});
  useEffect(() => {
    const label =
      ownLabel === undefined ? field.current?.querySelector('input')?.labels?.[0] : undefined;
    const next =
      label === undefined ? {} : label.id === '' ? { text: label.textContent } : { id: label.id };
    setLabelOf((now) => (now.id === next.id && now.text === next.text ? now : next));
  }, [ownLabel, id]);
  const count = combo.shown.length;
  const state = loadState(words, props);
  const { createLabel } = combo;
  const status = state.said ?? props.full ?? countText(count);
  return (
    <span
      ref={outer}
      {...dataOf(props)}
      {...lookOf(s['choose'], { size, accent, className, style })}
    >
      {children}
      <span ref={field} className={s['input-row']}>
        <TextField
          {...combo.input}
          {...(id === undefined ? {} : { id })}
          className={s['input']}
          aria-label={ownLabel}
          aria-describedby={props['aria-describedby']}
          invalid={invalid}
          required={isMissing}
          aria-required={required ? 'true' : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
        />
        <IconButton
          size="s"
          className={s['toggle']}
          icon={<ChevronDownIcon />}
          label={openLabel}
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={(e: { currentTarget: unknown }) => {
            if (e.currentTarget instanceof Element)
              e.currentTarget.parentElement?.querySelector('input')?.focus();
            combo.toggle();
          }}
        />
      </span>
      <FormValue
        name={props.name}
        value={props.multiple === true ? selected : (selected[0] ?? '')}
        disabled={disabled}
      />
      <div {...MANUAL} ref={popup} className={cx(s['popup'], m['pops'])}>
        <Options
          {...combo.list}
          aria-label={
            labelOf.id === undefined ? (ownLabel ?? labelOf.text ?? openLabel) : undefined
          }
          aria-labelledby={labelOf.id}
          aria-multiselectable={props.multiple === true ? 'true' : undefined}
          aria-busy={state.busy}
          selected={selected}
          onMouseDown={keepFocus}
        />
        {state.said === null ? (
          (count === 0 && createLabel === undefined) || props.full !== undefined ? (
            <div className={s['status']} aria-hidden="true">
              {status}
            </div>
          ) : null
        ) : (
          // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 押しても欄のフォーカスを保つだけ
          <div onMouseDown={keepFocus}>
            <LoadLine state={state} onRetry={props.onRetry} />
          </div>
        )}
      </div>
      {/* Always there: a screen reader only reads what changes in an element it already knows */}
      <VisuallyHidden status>
        {open ? status : null}
        {open && createLabel !== undefined ? `, ${createLabel}` : null}
      </VisuallyHidden>
    </span>
  );
}

/** What both take from their props for the words that are not in the list. */
const creating = <T extends ListItem>(
  props: FieldProps<T>,
  words: ReturnType<typeof useWords>,
) => ({
  onCreate: props.onCreate,
  newLine: (text: string) => ({ title: words.addNew(text), icon: <PlusIcon /> }),
  // What is on its way may be just that
  noCreate: loadState(words, props).said !== null,
});

export type ComboBoxProps<T extends ListItem = ListItem> = FieldProps<T> & {
  /** The item that is chosen. Left out, the control keeps it itself. */
  value?: T | undefined;
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: T | undefined;
  /** `undefined` when the field is emptied. */
  onChange?: ((value: T | undefined) => void) | undefined;
};

/**
 * Finds one item in a long list by typing. Words that are not in the list are not kept: when the
 * focus leaves, the field shows what was chosen. With `onCreate` they can be added.
 */
export function ComboBox<T extends ListItem>(props: ComboBoxProps<T>) {
  const words = useWords();
  const { value, change, ref } = useOwn<T | undefined, T | undefined>(props, undefined);
  const combo = useCombo<T>({
    ...creating(props, words),
    items: props.items,
    onSearch: props.onSearch,
    onNone: retryOf(props),
    onChoose: (item) => change(item),
    onEmptied: () => {
      if (value !== undefined) change(undefined);
    },
  });
  return (
    <Field
      {...props}
      outer={ref}
      combo={combo}
      value={combo.text ?? value?.title ?? ''}
      selected={value === undefined ? [] : [value.id]}
    />
  );
}

export type MultiSelectProps<T extends ListItem = ListItem> = FieldProps<T> & {
  /** The name of the list of what is chosen: `Chosen`. */
  chosenLabel?: string;
  /** The name of the button that takes one away: `Remove Tokyo`. */
  removeLabel?: (title: string) => string;
  /** How many can be chosen. Then the others are off, until one is taken away. */
  max?: number;
  /** The items that are chosen. Left out, the control keeps them itself. */
  value?: readonly T[];
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: readonly T[];
  /** Called with all that is chosen now. */
  onChange?: ((value: T[]) => void) | undefined;
};

/** Finds several items in a long list. What is chosen shows above the field, to be taken away. */
export function MultiSelect<T extends ListItem>(props: MultiSelectProps<T>) {
  const words = useWords();
  const { value, change, ref } = useOwn<readonly T[], T[]>(props, []);
  const { chosenLabel = words.chosen, removeLabel, max, ...field } = props;
  const isFull = max !== undefined && value.length >= max;
  const off = (item: T): T =>
    value.some(({ id }) => id === item.id) ? item : { ...item, disabled: true };
  const own = creating(field, words);
  const without = (id: string): T[] => value.filter((item) => item.id !== id);
  const combo = useCombo<T>({
    ...own,
    noCreate: own.noCreate || isFull,
    chosen: value,
    items: isFull ? field.items.map(off) : field.items,
    onSearch: field.onSearch,
    onNone: retryOf(field),
    keepOpen: true,
    onChoose: (item, adding) => {
      const others = without(item.id);
      if (others.length === value.length) change([...value, item]);
      else if (!adding) change(others);
    },
    onBack: () => change(value.slice(0, -1)),
  });
  const chosenRef = useRef<HTMLSpanElement>(null);
  const remove = (id: string): void => {
    // The list goes away with its last one: on to the field
    if (value.length === 1 && chosenRef.current?.contains(document.activeElement) === true)
      chosenRef.current.nextElementSibling?.querySelector('input')?.focus();
    change(without(id));
  };
  return (
    <Field
      {...field}
      multiple
      full={isFull ? words.chooseUpTo(max) : undefined}
      outer={ref}
      combo={combo}
      value={combo.text ?? ''}
      selected={value.map(({ id }) => id)}
    >
      <span ref={chosenRef} className={s['chosen']}>
        {value.length === 0 ? null : (
          <Tags
            label={chosenLabel}
            items={value}
            removeLabel={removeLabel ?? words.remove}
            {...(field.disabled === true ? {} : { onRemove: remove })}
          />
        )}
      </span>
    </Field>
  );
}
