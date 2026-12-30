/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useId, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { VisuallyHidden } from '../layout/layout';
import { enCommon } from '../words/wordsCommon';
import { enField } from '../words/wordsField';

import s from './formField.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enField);

/** What ties the control to its label and its messages. Spread it on the control. */
export type FormControl = {
  id: string;
  'aria-describedby': string | undefined;
  invalid: boolean;
  required: boolean;
};

export type FormFieldProps = {
  /** The id of the control. Left out, it gets one of its own. */
  id?: string;
  /** The name of the field, above it. */
  label: ReactNode;
  /** Has to be filled in: `Required` stands after the label. A text says it in other words. */
  required?: boolean | string;
  /** What to write, before the user gets it wrong. */
  hint?: ReactNode;
  /** Why the value cannot be used, and what to do. It marks the control as invalid. */
  error?: ReactNode;
  /**
   * How many characters fit, counted as `maxLength` of HTML does. The count stands below the field.
   * Nothing is cut off: a longer text stays, is marked as wrong, and stops the form.
   */
  limit?: number;
  /** Draws the control: `(control) => <TextField {...control} name="title" />`. */
  children: (control: FormControl) => ReactNode;
};

const isShown = (text: ReactNode): boolean =>
  text !== undefined && text !== null && text !== false && text !== '';

/** How long the text in the field is. Undefined until the page runs, and in a field without text. */
function useLength(limit: number | undefined, tooLong: string, children: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  const [length, setLength] = useState<number | undefined>(undefined);
  const isCounted = limit !== undefined;
  const isOver = limit !== undefined && length !== undefined && length > limit;
  const field = () =>
    ref.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea, input') ?? null;
  // Also when the app draws the field again: it may have put another text in
  useEffect(() => {
    if (isCounted) setLength(field()?.value.length);
  }, [isCounted, children]);
  useEffect(() => {
    const outer = ref.current;
    if (!isCounted || outer === null) return undefined;
    const count = (): void => setLength(field()?.value.length);
    // The event comes before the browser empties the fields
    const onReset = (): void => void setTimeout(count);
    outer.addEventListener('input', count);
    document.addEventListener('reset', onReset);
    return () => {
      outer.removeEventListener('input', count);
      document.removeEventListener('reset', onReset);
    };
  }, [isCounted]);
  useEffect(() => {
    if (!isOver) return undefined;
    const own = field();
    own?.setCustomValidity(tooLong);
    return () => own?.setCustomValidity('');
  }, [isOver, tooLong]);
  return { ref, length, isOver };
}

/** A control of a form with its label, and below it a hint and what is wrong. */
export function FormField(props: FormFieldProps) {
  const { id: given, label, required, hint, limit, children } = props;
  const words = useWords();
  const { ref, length, isOver } = useLength(
    limit,
    limit === undefined ? '' : words.tooLong(limit),
    children,
  );
  const error =
    isOver && limit !== undefined && !isShown(props.error) ? words.tooLong(limit) : props.error;
  const isRequired = required !== undefined && required !== false && required !== '';
  const ownId = useId();
  const id = given ?? ownId;
  const hasHint = isShown(hint);
  const invalid = isShown(error);
  return (
    <div ref={ref} className={s['form-field']}>
      {/* Named, for a control of several parts, such as a date */}
      <label className={s['label']} id={`${id}-label`} htmlFor={id}>
        {label}
        {isRequired ? (
          <span className={s['required']}>{required === true ? words.required : required}</span>
        ) : null}
      </label>
      {children({
        id,
        'aria-describedby': cx(
          hasHint && `${id}-hint`,
          limit !== undefined && `${id}-limit`,
          invalid && `${id}-error`,
        ),
        invalid,
        required: isRequired,
      })}
      {limit === undefined ? null : (
        <p className={cx(s['count'], isOver && s['is-over'])}>
          {length === undefined ? null : (
            <span aria-hidden="true">{`${String(length)} / ${String(limit)}`}</span>
          )}
          {/* Not the count: it would be read at every key */}
          {length === undefined ? (
            <span id={`${id}-limit`}>{words.charactersUpTo(limit)}</span>
          ) : (
            <VisuallyHidden>
              <span id={`${id}-limit`}>{words.charactersUpTo(limit)}</span>
            </VisuallyHidden>
          )}
        </p>
      )}
      {hasHint ? (
        <p className={s['hint']} id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {/* Always there, so that a screen reader reads the error when it appears */}
      <div className={s['error']} id={`${id}-error`} aria-live="polite">
        {error}
      </div>
    </div>
  );
}
