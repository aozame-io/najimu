/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useId, type ReactNode } from '#jsx';

import { cx } from '../../src/dom';
import { enCommon } from '../words/wordsCommon';

import s from './formField.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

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
  label: ReactNode;
  /** Has to be filled in: `Required` stands after the label. A text says it in other words. */
  required?: boolean | string;
  /** What to write, before the user gets it wrong. */
  hint?: ReactNode;
  /** Why the value cannot be used, and what to do. It marks the control as invalid. */
  error?: ReactNode;
  /** Draws the control: `(control) => <TextField {...control} name="title" />`. */
  children: (control: FormControl) => ReactNode;
};

const isShown = (text: ReactNode): boolean =>
  text !== undefined && text !== null && text !== false && text !== '';

/** A control of a form with its label, and below it a hint and what is wrong. */
export function FormField({ id: given, label, required, hint, error, children }: FormFieldProps) {
  const words = useWords();
  const isRequired = required !== undefined && required !== false && required !== '';
  const ownId = useId();
  const id = given ?? ownId;
  const hasHint = isShown(hint);
  const invalid = isShown(error);
  return (
    <div className={s['form-field']}>
      {/* Named, for a control of several parts, such as a date */}
      <label className={s['label']} id={`${id}-label`} htmlFor={id}>
        {label}
        {isRequired ? (
          <span className={s['required']}>{required === true ? words.required : required}</span>
        ) : null}
      </label>
      {children({
        id,
        'aria-describedby': cx(hasHint && `${id}-hint`, invalid && `${id}-error`),
        invalid,
        required: isRequired,
      })}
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
