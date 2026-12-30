/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useRef } from '#jsx';

import { cx } from '../../shared/dom';
import { isComposing } from '../../shared/keys';
import { LoadLine } from '../feedback/loadParts';
import { loadState, retryOf, type LoadProps } from '../feedback/loadState';
import { inputOf, type FieldEvent } from '../forms/input';
import { Options } from '../forms/options';
import { SearchField } from '../forms/textFields';
import { VisuallyHidden } from '../layout/layout';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { keepFocus, MANUAL, showBeside } from '../overlays/popup';
import { enCommon } from '../words/wordsCommon';
import type { ListItem, ListKeyEvent } from './listNav';
import { useCombo } from './useCombo';

import m from '../../shared/motion.module.css';
import s from '../forms/choose.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type SearchBoxProps<T extends ListItem = ListItem> = LookProps &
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
    /** Its name in a form that is sent, with the words. */
    name?: string;
    /** The words. Left out, the field keeps them itself. */
    value?: string;
    /** The words at first, while the field keeps them. */
    defaultValue?: string;
    /** Called with the words, each time they change. */
    onChange?: ((value: string) => void) | undefined;
    /** What is suggested: words that were searched before, pages, people. With `onSearch`, what was found. */
    items: readonly T[];
    /** Finds the suggestions elsewhere, such as on a server. Called for each change of the words. */
    onSearch?: (text: string) => void;
    /** Enter: search for these words. */
    onSubmit?: ((text: string) => void) | undefined;
    /** A suggestion was chosen. Left out, its title is searched for, as if it was typed. */
    onChoose?: ((item: T) => void) | undefined;
  };

/**
 * A `SearchField` that suggests something while the user types. Other than in a `ComboBox`, what is
 * typed counts: Enter searches for it, whether it is in the list or not.
 */
export function SearchBox<T extends ListItem>(props: SearchBoxProps<T>) {
  const { id, onSubmit, onChoose, onSearch, name, placeholder, disabled = false } = props;
  const { invalid = false, required = false } = props;
  const { size, accent, className, style } = props;
  const words = useWords();
  const { value, change, ref } = useOwn<string>(props, '');
  useFieldFocus(props, ref);
  const field = useRef<HTMLSpanElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const submit = (text: string): void => {
    if (text.trim() !== '') onSubmit?.(text.trim());
  };
  const combo = useCombo<T>({
    items: props.items,
    onSearch,
    onNone: retryOf(props),
    newLine: (title) => ({ title }),
    onChoose: (item) => {
      if (onChoose !== undefined) {
        onChoose(item);
        return;
      }
      const input = field.current?.querySelector('input');
      if (input !== null && input !== undefined) input.value = item.title;
      change(item.title);
      submit(item.title);
    },
  });
  const state = loadState(words, props);
  const count = combo.shown.length;
  // Without a suggestion there is nothing to say: any words can be searched for
  const isShown = combo.open && (count > 0 || state.said !== null);
  useEffect(() => (isShown ? showBeside(popup.current, field.current) : undefined), [isShown]);
  const { onInput, onKeyDown, ...input } = combo.input;
  return (
    <span ref={ref} {...dataOf(props)} {...lookOf(s['choose'], { size, accent, className, style })}>
      <span ref={field}>
        <SearchField
          {...input}
          {...(id === undefined ? {} : { id })}
          {...(name === undefined ? {} : { name })}
          {...(placeholder === undefined ? {} : { placeholder })}
          aria-label={props['aria-label']}
          aria-describedby={props['aria-describedby']}
          aria-expanded={isShown ? 'true' : 'false'}
          {...{ invalid, required, disabled }}
          enterKeyHint="search"
          value={value}
          onInput={(e: FieldEvent) => {
            change(inputOf(e)?.value ?? '');
            onInput(e);
          }}
          onKeyDown={(e: ListKeyEvent & FieldEvent) => {
            const isPlain = e.key === 'Enter' && !isComposing(e);
            if (isPlain && combo.input['aria-activedescendant'] === undefined) {
              // A form around it is sent, as with any field
              combo.close();
              submit(inputOf(e)?.value ?? '');
            } else onKeyDown(e);
          }}
        />
      </span>
      <div {...MANUAL} ref={popup} className={cx(s['popup'], m['pops'])}>
        <Options
          {...combo.list}
          aria-label={props['aria-label'] ?? words.openList}
          aria-busy={state.busy}
          selected={[]}
          onMouseDown={keepFocus}
        />
        {state.said === null ? null : (
          // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 押しても欄のフォーカスを保つだけ
          <div onMouseDown={keepFocus}>
            <LoadLine state={state} onRetry={props.onRetry} />
          </div>
        )}
      </div>
      <VisuallyHidden status>{isShown ? (state.said ?? words.found(count)) : null}</VisuallyHidden>
    </span>
  );
}
