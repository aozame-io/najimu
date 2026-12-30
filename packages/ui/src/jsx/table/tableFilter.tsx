/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronDownIcon, FilterIcon } from '#icons';
import { useEffect, useId, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { Button, IconButton } from '../buttons/button';
import { Choice, Choices, TextField } from '../forms/field';
import { FormField } from '../forms/formField';
import { inputOf, type FieldEvent } from '../forms/input';
import { Icon } from '../icons/icon';
import { AUTO } from '../overlays/popup';
import { usePopover } from '../overlays/usePopover';
import { matching } from '../select/listNav';
import { DateField } from '../time/dateField';
import { enCommon } from '../words/wordsCommon';
import { enFilter } from '../words/wordsFilter';
import { isFiltering, type Filter } from './tableRows';

import m from '../../shared/motion.module.css';
import s from './tableFilter.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enFilter);

/** One thing to tick in a filter. `id` is what the `value` of the column gives. */
export type FilterOption = {
  /** What the rows have as their `value`. */
  id: string;
  /** The words that show for it. */
  title: string;
  /** How many there are of it, where you know. */
  count?: number;
};

/** From how many choices on there is a field to find one. */
const MANY = 10;

/** How a column is filtered: the kind of field, or the choices to tick. */
export type FilterKind = 'text' | 'number' | 'date' | readonly FilterOption[];

export type ColumnFilterProps = {
  /** The title of the column. */
  title: string;
  kind: FilterKind;
  filter: Filter | undefined;
  /** `undefined` takes the filter of the column away. */
  onFilter: (filter: Filter | undefined) => void;
  locale?: string | undefined;
  /** The button says the title. Else it is an icon beside it. */
  isNamed?: boolean;
};

/** Digits as they are typed in Japanese too: `１２` is 12. Nothing, or no number, is no end. */
function typedNumber(text: string): number | undefined {
  const plain = text.normalize('NFKC').replaceAll(',', '').trim();
  const number = Number(plain);
  return plain === '' || Number.isNaN(number) ? undefined : number;
}

type EndProps = { id: string; value: number | undefined; onChange: (value?: number) => void };

/** One end of a range of numbers. What is typed stays as typed while it means the same number. */
function NumberEnd({ id, value, onChange }: EndProps) {
  const [typed, setTyped] = useState('');
  return (
    <TextField
      id={id}
      inputMode="decimal"
      autoComplete="off"
      value={typedNumber(typed) === value ? typed : String(value ?? '')}
      onInput={(e: FieldEvent) => {
        const text = inputOf(e)?.value ?? '';
        setTyped(text);
        onChange(typedNumber(text));
      }}
    />
  );
}

type OptionsProps = {
  name: string;
  options: readonly FilterOption[];
  values: readonly string[];
  onChange: (values: string[]) => void;
};

/** The choices to tick. A long list has a field over it that finds some. */
function OptionList({ name, options, values, onChange }: OptionsProps) {
  const words = useWords();
  const [text, setText] = useState('');
  const isLong = options.length > MANY;
  const shown = isLong ? matching(options, text) : options;
  return (
    <>
      {isLong ? (
        <TextField
          type="search"
          className={s['find']}
          aria-label={words.findIn(name)}
          placeholder={words.find}
          autoComplete="off"
          value={text}
          onInput={(e: FieldEvent) => setText(inputOf(e)?.value ?? '')}
        />
      ) : null}
      <Choices role="group" label={name}>
        {shown.map(({ id, title, count }) => (
          <Choice
            key={id}
            type="checkbox"
            checked={values.includes(id)}
            onChange={(on) =>
              onChange(on ? [...values, id] : values.filter((value) => value !== id))
            }
          >
            {title}
            {count === undefined ? null : (
              <>
                {' '}
                <span className={s['count']}>{count}</span>
              </>
            )}
          </Choice>
        ))}
      </Choices>
      {isLong ? (
        <span className={s['found']} role="status">
          {text === '' ? null : words.found(shown.length)}
        </span>
      ) : null}
    </>
  );
}

type Named = { name: string };

/** The fields of one kind of filter. */
export function FilterFields({
  title,
  kind,
  filter,
  onFilter,
  locale,
  name,
}: ColumnFilterProps & Named) {
  const words = useWords();
  const now: Filter = filter ?? {};
  if (kind === 'text') {
    return (
      <TextField
        type="search"
        aria-label={name}
        placeholder={title}
        autoComplete="off"
        value={'text' in now ? now.text : ''}
        onInput={(e: FieldEvent) => onFilter({ text: inputOf(e)?.value ?? '' })}
      />
    );
  }
  if (kind === 'number') {
    const range = {
      min: 'min' in now ? now.min : undefined,
      max: 'max' in now ? now.max : undefined,
    };
    return (
      <div className={s['range']}>
        <FormField label={words.minimum}>
          {({ id }) => (
            <NumberEnd id={id} value={range.min} onChange={(min) => onFilter({ ...range, min })} />
          )}
        </FormField>
        <FormField label={words.maximum}>
          {({ id }) => (
            <NumberEnd id={id} value={range.max} onChange={(max) => onFilter({ ...range, max })} />
          )}
        </FormField>
      </div>
    );
  }
  if (kind === 'date') {
    const range = {
      from: 'from' in now ? now.from : undefined,
      to: 'to' in now ? now.to : undefined,
    };
    const own = locale === undefined ? {} : { locale };
    return (
      <div className={s['range']}>
        <FormField label={words.from}>
          {({ id }) => (
            <DateField
              id={id}
              {...own}
              value={range.from}
              max={range.to}
              onChange={(from) => onFilter({ ...range, from })}
            />
          )}
        </FormField>
        <FormField label={words.to}>
          {({ id }) => (
            <DateField
              id={id}
              {...own}
              value={range.to}
              min={range.from}
              onChange={(to) => onFilter({ ...range, to })}
            />
          )}
        </FormField>
      </div>
    );
  }
  const values = 'values' in now ? now.values : [];
  return (
    <OptionList
      name={name}
      options={kind}
      values={values}
      onChange={(next) => onFilter({ values: next })}
    />
  );
}

/**
 * The button in the head of a column that opens its filter. It shows when the column is filtered,
 * and says so in its name. Escape or a press elsewhere closes the panel; the rows change at once.
 */
export function ColumnFilter(props: ColumnFilterProps): ReactNode {
  const { title, filter, onFilter } = props;
  const words = useWords();
  const id = useId();
  const { ref, isOpen, wasOpen } = usePopover('start');
  // Open, the first field has the focus: what is typed next is the filter
  useEffect(() => {
    if (isOpen) ref.current?.querySelector('input')?.focus();
  }, [isOpen, ref]);
  const isOn = isFiltering(filter);
  const name = words.filterBy(title);
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span className={s['anchor']}>
      {props.isNamed === true ? (
        <Button
          {...opener}
          className={cx(s['named'], isOn && s['is-on'])}
          aria-label={isOn ? words.filteredBy(title) : name}
        >
          {title}
          <Icon name={ChevronDownIcon} size="s" />
        </Button>
      ) : (
        <IconButton
          size="s"
          {...opener}
          className={cx(s['open'], isOn && s['is-on'])}
          icon={<FilterIcon />}
          label={isOn ? words.filteredBy(title) : name}
        />
      )}
      <div
        {...AUTO}
        ref={ref}
        className={cx(s['panel'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={name}
      >
        {wasOpen ? (
          <>
            <FilterFields {...props} name={name} />
            <div className={s['actions']}>
              <Button emphasis="quiet" onClick={() => onFilter(undefined)}>
                {words.clear}
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </span>
  );
}
