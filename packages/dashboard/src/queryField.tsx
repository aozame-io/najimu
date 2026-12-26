/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { SearchIcon } from '#icons';
import { useEffect, useId, useRef, useState } from '#jsx';
import { TextField, VisuallyHidden } from '#ui';
import {
  ariaBool,
  ARROWS,
  cx,
  Icon,
  inputOf,
  isComposing,
  keepFocus,
  type ListItem,
  type ListKeyEvent,
  matching,
  movedIn,
  optionId,
  Options,
  showBeside,
  takeKey,
  useOpened,
  useOwn,
  type FieldEvent,
} from '#ui/internal';

import { askedAt, filledIn, type QueryKey } from './queryText';
import { enQuery } from './wordsWatch';

import s from './queryField.module.css';

const useWords = /* @__PURE__ */ wordsOf(enQuery);

export type QueryFieldProps = {
  /** The name of the field: `Search the logs`. In a `FormField`, leave it out. */
  'aria-label'?: string;
  /** Given by a `FormField`. */
  id?: string;
  'aria-describedby'?: string | undefined;
  /** What the user can ask for, with the values that are known. */
  keys: readonly QueryKey[];
  /** The text of the query. Left out, the control keeps it itself. */
  value?: string;
  /** The text at first, where the app does not keep it. */
  defaultValue?: string;
  /** Called while it is typed. */
  onChange?: ((value: string) => void) | undefined;
  /** Called for Enter, with the text: the time to ask the server. */
  onSubmit?: ((value: string) => void) | undefined;
  /** Its name in a form that is sent. */
  name?: string;
  placeholder?: string;
  /** Marks a query that the server cannot read. */
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** More than this is no help: another letter finds less. */
const MOST = 50;

/**
 * A line to ask for logs, traces or numbers with: `service:web status:>=500`. While it is typed it
 * suggests the keys, and then the values of a key. What it means is up to the app: `parseQuery` takes it
 * apart.
 */
export function QueryField(props: QueryFieldProps) {
  const { keys, onSubmit, className, id, name, placeholder, 'aria-describedby': hint } = props;
  const { invalid = false, required = false, disabled = false, 'aria-label': label } = props;
  const words = useWords();
  const listId = useId();
  const { value, change, ref } = useOwn<string>(props, '');
  const { open, setOpen, wasOpen } = useOpened();
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState<string | undefined>(undefined);
  const popupRef = useRef<HTMLDivElement>(null);
  /** Where the caret goes once the text that was chosen is in the field. */
  const nextRef = useRef<number | null>(null);
  const inputIn = (): HTMLInputElement | null => ref.current?.querySelector('input') ?? null;

  const asked = open ? askedAt(value, Math.min(caret, value.length)) : undefined;
  const items = suggestionsOf(keys, asked);
  const isShown = open && items.length > 0;
  useEffect(
    () => (isShown ? showBeside(popupRef.current, ref.current) : undefined),
    [isShown, ref],
  );
  useEffect(() => {
    if (nextRef.current === null) return;
    inputIn()?.setSelectionRange(nextRef.current, nextRef.current);
    nextRef.current = null;
  });

  const close = (): void => {
    setOpen(false);
    setActive(undefined);
  };
  const look = (event: FieldEvent): void => {
    const input = inputOf(event);
    setCaret(input?.selectionStart ?? 0);
  };
  const choose = ({ title }: ListItem): void => {
    if (asked === undefined) return;
    const next = filledIn(value, asked, title);
    nextRef.current = next.caret;
    change(next.text);
    setCaret(next.caret);
    setActive(undefined);
    // After a key its values are next. After a value it is done
    setOpen(asked.key === undefined);
  };
  const onKeyDown = (event: ListKeyEvent & FieldEvent): void => {
    if (isComposing(event) || event.ctrlKey || event.metaKey) return;
    const move = ARROWS[event.key];
    if (move === 'next' || move === 'previous') {
      if (isShown)
        setActive(movedIn(items, active, active === undefined && move === 'next' ? 'first' : move));
      else {
        look(event);
        setOpen(true);
      }
      takeKey(event);
    } else if (event.key === 'Enter') {
      const item = items.find(({ id: one }) => one === active);
      if (item === undefined) {
        close();
        if (onSubmit === undefined) return;
        onSubmit(value);
        takeKey(event);
      } else {
        choose(item);
        takeKey(event);
      }
    } else if (event.key === 'Escape' && isShown) {
      close();
      takeKey(event);
    }
  };
  return (
    <span ref={ref} className={cx(s['query'], className)}>
      <TextField
        {...(id === undefined ? {} : { id })}
        {...(name === undefined ? {} : { name })}
        {...(placeholder === undefined ? {} : { placeholder })}
        className={s['field']}
        before={<Icon name={SearchIcon} />}
        aria-label={label}
        aria-describedby={hint}
        role="combobox"
        autoComplete="off"
        {...AS_TYPED}
        enterKeyHint="search"
        aria-autocomplete="list"
        aria-expanded={ariaBool(isShown)}
        aria-controls={listId}
        aria-activedescendant={isShown ? optionId(listId, items, active) : undefined}
        invalid={invalid}
        required={required}
        disabled={disabled}
        value={value}
        onInput={(event: FieldEvent) => {
          look(event);
          change(inputOf(event)?.value ?? '');
          setActive(undefined);
          setOpen(true);
        }}
        onClick={(event: FieldEvent) => {
          look(event);
          setOpen(true);
        }}
        onBlur={close}
        onKeyDown={onKeyDown}
      />
      <div popover="manual" ref={popupRef} className={s['popup']}>
        <Options
          id={listId}
          items={wasOpen ? items : NONE}
          active={active}
          selected={NONE}
          aria-label={label}
          onChoose={choose}
          onMouseDown={keepFocus}
        />
      </div>
      <VisuallyHidden status>
        {isShown ? words.querySuggestions(items.length) : null}
      </VisuallyHidden>
    </span>
  );
}

const NONE: readonly never[] = [];

const AS_TYPED: Record<string, string> = { autoCapitalize: 'none', spellCheck: 'false' };

/** The keys, or the values of the key before the caret, that have in them what is typed. */
function suggestionsOf(
  keys: readonly QueryKey[],
  asked: ReturnType<typeof askedAt>,
): readonly ListItem[] {
  if (asked === undefined) return NONE;
  if (asked.key === undefined)
    return matching(
      keys.map(({ key, label }) => ({
        id: key,
        title: key,
        ...(label === undefined ? {} : { description: label, keywords: label }),
      })),
      asked.typed,
    ).slice(0, MOST);
  const values = keys.find(({ key }) => key === asked.key)?.values ?? NONE;
  const found = matching(
    values.map((value) => ({ id: value, title: value })),
    asked.typed,
  );
  // It is written already: nothing is left to suggest
  return found.length === 1 && found[0]?.title === asked.typed ? NONE : found.slice(0, MOST);
}
