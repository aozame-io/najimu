/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useId, useRef, useState } from '#jsx';
import { Tags, TextField, VisuallyHidden, type LookProps } from '#ui';
import {
  cx,
  inputOf,
  isComposing,
  lookOf,
  useNow,
  useOwn,
  type FieldEvent,
  type ListKeyEvent,
} from '#ui/internal';

import { hasSeveral, isEmail, readEmails, sameKey, withoutTwice } from './emails';
import { enMembers } from './wordsMembers';

import s from './emailsField.module.css';

const useWords = /* @__PURE__ */ wordsOf(enMembers);

export type EmailsFieldProps = LookProps & {
  /** Given by a `FormField`. */
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string | undefined;
  invalid?: boolean;
  /** The form is not sent without an address. */
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** The addresses, each once. Only what is an address gets here. Left out, the control keeps them itself. */
  value?: readonly string[];
  /** The addresses at first, where the app does not keep them. */
  defaultValue?: readonly string[];
  /** Called with all the addresses, after each one that is added or taken away. */
  onChange?: ((emails: string[]) => void) | undefined;
  /**
   * Why an address cannot be taken, in words for the user: `Already a member`. `undefined`: it can.
   * One that cannot stays in the field with the reason.
   */
  check?: ((email: string) => string | undefined) | undefined;
  /** Its name in a form that is sent, with a value for each address. */
  name?: string;
};

/** Not corrected by a phone, and not filled in with the address of the user. */
const AS_TYPED: Record<string, string> = {
  autoCapitalize: 'none',
  autoComplete: 'off',
  spellCheck: 'false',
};

/** What a paste brings, which each framework types in its own way. */
type PasteEvent = {
  clipboardData: { getData: (type: string) => string } | null;
  preventDefault: () => void;
};

/** Whether the mouse is down. A press on a button takes the focus from the field before it is a click. */
function usePress() {
  const isDown = useRef(false);
  useEffect(() => {
    const onDown = (): void => {
      isDown.current = true;
    };
    const onUp = (): void => {
      isDown.current = false;
    };
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('mouseup', onUp, true);
    return () => {
      document.removeEventListener('mousedown', onDown, true);
      document.removeEventListener('mouseup', onUp, true);
    };
  }, []);
  return isDown;
}

/**
 * Several email addresses, typed or pasted: with commas or line breaks between them, or as mail apps
 * write them, `Ada <ada@example.com>`. What is no address is not dropped: it stays in the field, which
 * says so, and the form is not sent until it is put right.
 */
export function EmailsField(props: EmailsFieldProps) {
  const words = useWords();
  const { value, change, ref, resets } = useOwn<readonly string[], string[]>(props, []);
  const { invalid = false, required = false, disabled = false, check, name } = props;
  const { size, accent, className, style } = props;
  const [text, setText] = useState('');
  const [problem, setProblem] = useState('');
  const [said, setSaid] = useState('');
  const problemId = useId();
  const isDown = usePress();

  useEffect(() => {
    if (resets === 0) return;
    setText('');
    setProblem('');
  }, [resets]);
  // The browser holds the form back, and shows the words at the field
  useEffect(() => {
    ref.current?.querySelector('input')?.setCustomValidity(problem);
  }, [problem, ref]);

  /** Takes the addresses out of the text. What cannot be taken is left in the field. */
  const take = (typed: string): void => {
    const known = new Set(value.map(sameKey));
    const read = readEmails(typed).filter((email) => !known.has(sameKey(email)));
    const wrong = read.filter((email) => !isEmail(email));
    const refused = read.flatMap((email) => {
      const reason = isEmail(email) ? check?.(email) : undefined;
      return reason === undefined ? [] : [{ email, reason }];
    });
    const left = new Set([...wrong, ...refused.map(({ email }) => email)]);
    const good = read.filter((email) => !left.has(email));
    setText([...left].join(', '));
    setProblem(
      [
        ...(wrong.length === 0 ? [] : [words.notEmails(wrong)]),
        ...refused.map(({ email, reason }) => `${email}: ${reason}`),
      ].join('\n'),
    );
    if (good.length === 0) return;
    setSaid(good.join(', '));
    change(withoutTwice([...value, ...good]));
  };
  const now = useNow({ take, text });
  const takeText = (): void => {
    if (now.current.text.trim() !== '') now.current.take(now.current.text);
  };

  const onKeyDown = (e: ListKeyEvent): void => {
    if (isComposing(e)) return;
    if (e.key === 'Enter' && text.trim() !== '') {
      e.preventDefault(); // the next one sends the form
      take(text);
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      // Back into the field, where a wrong letter can be put right
      e.preventDefault();
      setText(value.at(-1) ?? '');
      change(value.slice(0, -1));
    }
  };
  const onPaste = (e: PasteEvent): void => {
    const pasted = e.clipboardData?.getData('text/plain') ?? '';
    // One line of a field: the browser would take the line breaks out, and glue two addresses together
    if (!hasSeveral(pasted)) return;
    e.preventDefault();
    take(`${text}, ${pasted}`);
  };
  const isWrong = problem !== '';
  return (
    <span ref={ref} {...lookOf(s['emails'], { size, accent, className, style })}>
      {value.length === 0 ? null : (
        <Tags
          label={props['aria-label'] ?? words.emails}
          items={value.map((email) => ({ id: email, title: email }))}
          {...(disabled
            ? {}
            : { onRemove: (email: string) => change(value.filter((one) => one !== email)) })}
        />
      )}
      <TextField
        {...AS_TYPED}
        {...(props.id === undefined ? {} : { id: props.id })}
        {...(props.placeholder === undefined ? {} : { placeholder: props.placeholder })}
        inputMode="email"
        aria-label={props['aria-label']}
        aria-describedby={cx(props['aria-describedby'], isWrong ? problemId : undefined)}
        aria-required={required ? 'true' : undefined}
        invalid={isWrong ? true : invalid}
        // The addresses that were taken are not in the field any more: with one, none is missing
        required={value.length === 0 ? required : false}
        disabled={disabled}
        value={text}
        onInput={(e: FieldEvent) => {
          const typed = inputOf(e)?.value ?? '';
          if (/[,;、，；]\s*$/u.test(typed) && typed.trim().length > 1) take(typed);
          else {
            setText(typed);
            setProblem('');
          }
        }}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => {
          // The addresses that are taken push down what is below the field. During a press that would move the
          // button away from under the mouse, and the press would do nothing
          if (isDown.current)
            document.addEventListener('mouseup', takeText, { capture: true, once: true });
          else takeText();
        }}
      />
      {/* Always there, so that a screen reader reads what appears in it */}
      <span className={s['problem']} id={problemId} aria-live="polite">
        {problem}
      </span>
      {name === undefined
        ? null
        : value.map((email) => (
            <input key={email} type="hidden" name={name} value={email} disabled={disabled} />
          ))}
      <VisuallyHidden status>{said}</VisuallyHidden>
    </span>
  );
}
