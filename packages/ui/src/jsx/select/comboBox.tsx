/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useRef } from '#jsx';

import { retryOf } from '../feedback/loadState';
import { useOwn } from '../lib/useOwn';
import { Field } from './comboField';
import { creating, useChosen, useWords, type FieldProps } from './comboParts';
import type { ListItem } from './listNav';
import { Tags } from './tags';
import { useCombo } from './useCombo';

import s from '../forms/choose.module.css';

export type ComboBoxProps<T extends ListItem = ListItem> = FieldProps<T> & {
  /** The id of what is chosen. Left out, the control keeps it itself. */
  value?: string | undefined;
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: string | undefined;
  /** Gets the id, and the item with it. Both are `undefined` when the field is emptied. */
  onChange?: ((value: string | undefined, item: T | undefined) => void) | undefined;
  /** The item of `value`, for its name, where `items` does not have it yet: with `onSearch`. */
  chosenItem?: T | undefined;
};

/**
 * Finds one item in a long list by typing. Words that are not in the list are not kept: when the
 * focus leaves, the field shows what was chosen. With `onCreate` they can be added.
 */
export function ComboBox<T extends ListItem>(props: ComboBoxProps<T>) {
  const words = useWords();
  const { onChange, chosenItem, ...field } = props;
  const { value: id, change, ref } = useOwn<string | undefined>(field, undefined);
  const { chosen, known } = useChosen(
    props,
    id === undefined || id === '' ? [] : [id],
    chosenItem === undefined ? [] : [chosenItem],
  );
  const [value] = chosen;
  const combo = useCombo<T>({
    ...creating(props, words),
    items: props.items,
    onSearch: props.onSearch,
    onNone: retryOf(props),
    onChoose: (item) => {
      known.set(item.id, item);
      change(item.id);
      onChange?.(item.id, item);
    },
    onEmptied: () => {
      if (value === undefined) return;
      change(undefined);
      onChange?.(undefined, undefined);
    },
  });
  return (
    <Field
      {...field}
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
  /** The ids of what is chosen. Left out, the control keeps them itself. */
  value?: readonly string[];
  /** What is chosen at first, where the app does not keep it. */
  defaultValue?: readonly string[];
  /** Gets the ids of all that is chosen now, and the items with them. */
  onChange?: ((value: string[], items: T[]) => void) | undefined;
  /** The items of `value`, for their names, where `items` does not have them yet: with `onSearch`. */
  chosenItems?: readonly T[] | undefined;
};

/** Finds several items in a long list. What is chosen shows above the field, to be taken away. */
export function MultiSelect<T extends ListItem>(props: MultiSelectProps<T>) {
  const words = useWords();
  const { chosenLabel = words.chosen, removeLabel, max, ...rest } = props;
  const { onChange, chosenItems = [], ...field } = rest;
  const own = useOwn<readonly string[]>(field, []);
  const { chosen: value, known } = useChosen(props, own.value, chosenItems);
  const change = (ids: string[]): void => {
    own.change(ids);
    onChange?.(
      ids,
      ids.flatMap((id) => known.get(id) ?? []),
    );
  };
  const isFull = max !== undefined && value.length >= max;
  const off = (item: T): T =>
    value.some(({ id }) => id === item.id) ? item : { ...item, disabled: true };
  const making = creating(field, words);
  const without = (id: string): string[] => own.value.filter((other) => other !== id);
  const combo = useCombo<T>({
    ...making,
    noCreate: making.noCreate || isFull,
    chosen: value,
    items: isFull ? field.items.map(off) : field.items,
    onSearch: field.onSearch,
    onNone: retryOf(field),
    keepOpen: true,
    onChoose: (item, adding) => {
      const others = without(item.id);
      if (others.length === own.value.length) {
        known.set(item.id, item);
        change([...own.value, item.id]);
      } else if (!adding) change(others);
    },
    onBack: () => change(own.value.slice(0, -1)),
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
      outer={own.ref}
      combo={combo}
      value={combo.text ?? ''}
      selected={own.value}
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
