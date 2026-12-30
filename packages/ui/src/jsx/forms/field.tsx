/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';
import {
  fieldProps,
  NativeSelect,
  textAreaProps,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from '#jsx';

import { checkedOf, cx } from '../../shared/dom';
import { lookOf, type Look, type LookProps } from '../lib/look';

import s from '../../shared/field.module.css';

/** The kinds of `<input>` that take a line of text. The others have a component of their own, or are buttons. */
type TextType =
  | 'text'
  | 'email'
  | 'url'
  | 'tel'
  | 'password'
  | 'search'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'month'
  | 'week'
  | 'file';

/** `size` is that of the design system, not the width in letters that HTML has under this name. */
type Own<Props> = Props extends unknown ? Omit<Props, 'size'> & Look : never;

export type TextFieldProps = Own<SafeProps<'input'>> & {
  /** For the keyboard of a phone, and for what the browser checks and fills in. */
  type?: TextType;
  /** Marks a value that cannot be used, for the eye and for screen readers. */
  invalid?: boolean;
  /** In the field, before the text: an icon, or a few characters such as `$` or `https://`. */
  before?: ReactNode;
  /** In the field, after the text: a unit such as `kg`, an icon, or a small button. */
  after?: ReactNode;
};

/** A press beside the text, on the icon or the unit, is one on the field. */
function focusField(e: { target: unknown; currentTarget: unknown }): void {
  const { target, currentTarget } = e;
  if (!(target instanceof Element && currentTarget instanceof Element)) return;
  if (target.closest('button, a, input') === null) currentTarget.querySelector('input')?.focus();
}

/** One line of text, a number or a date. Give it an `id` with a `<label>`, or an `aria-label`. */
export function TextField({
  invalid = false,
  before,
  after,
  disabled,
  size,
  accent,
  className,
  style,
  ...props
}: TextFieldProps) {
  const isBare = before === undefined && after === undefined;
  const input = (
    <input
      type="text"
      aria-invalid={invalid ? 'true' : undefined}
      disabled={disabled}
      {...safeProps(fieldProps(props))}
      {...(isBare
        ? lookOf(cx(s['input'], invalid && s['is-invalid']), { size, accent, className, style })
        : { className: s['within'] })}
    />
  );
  if (isBare) return input;
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- for the pointer only: the keys reach the input itself
    <span
      {...lookOf(
        cx(s['input'], s['has-more'], invalid && s['is-invalid'], disabled === true && s['is-off']),
        {
          size,
          accent,
          className,
          style,
        },
      )}
      onClick={focusField}
    >
      {before === undefined ? null : <span className={s['more']}>{before}</span>}
      {input}
      {/* The focus line of the input, around the whole field */}
      <span className={s['ring']} />
      {after === undefined ? null : <span className={s['more']}>{after}</span>}
    </span>
  );
}

export type TextAreaProps = SafeProps<'textarea'> &
  Look & {
    /** Marks a value that cannot be used, for the eye and for screen readers. */
    invalid?: boolean;
    /** For JSON and the like: a fixed-width font. */
    code?: boolean;
    /** As high as the text in it, from `rows` up to half of the window. Then it scrolls. */
    grows?: boolean;
  };

/** Several lines of text. */
export function TextArea({
  invalid = false,
  code = false,
  grows = false,
  size,
  accent,
  className,
  style,
  ...props
}: TextAreaProps) {
  return (
    <textarea
      rows={3}
      aria-invalid={invalid ? 'true' : undefined}
      {...safeProps(textAreaProps(props))}
      {...lookOf(
        cx(s['input'], code && s['is-code'], grows && s['grows'], invalid && s['is-invalid']),
        {
          size,
          accent,
          className,
          style,
        },
      )}
    />
  );
}

export type SelectProps = Own<SafeProps<'select'>> & {
  /** Marks a value that cannot be used, for the eye and for screen readers. */
  invalid?: boolean;
};

/** One value out of a list, as `<option>`s: the browser's own list. In a bar, use `ToolSelect`. */
export function Select({ invalid = false, size, accent, className, style, ...props }: SelectProps) {
  return (
    <NativeSelect
      aria-invalid={invalid ? 'true' : undefined}
      {...safeProps(props)}
      {...lookOf(cx(s['input'], invalid && s['is-invalid']), { size, accent, className, style })}
    />
  );
}

export type SwitchProps = Omit<
  SafeProps<'input'>,
  'type' | 'role' | 'checked' | 'onChange' | 'className' | 'size' | 'style'
> &
  LookProps & {
    /** Left out, the browser keeps it: read it from the form, and start it with `defaultChecked`. */
    checked?: boolean | undefined;
    /** Called with whether it is on now. */
    onChange?: ((checked: boolean) => void) | undefined;
    /** The label. Left out only where something else names it, as the title of a `SettingRow`. */
    children?: ReactNode;
    /**
     * The change is being saved: its knob turns, and a press does nothing until that is over. It
     * keeps the focus, which a `disabled` one loses.
     */
    busy?: boolean;
  };

/** On or off, at once. In a form that is sent later, use a checkbox. */
export function Switch({
  children,
  checked,
  onChange,
  id,
  size,
  accent,
  className,
  style,
  busy = false,
  ...props
}: SwitchProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const labelRef = useRef<HTMLLabelElement>(null);
  useEffect(() => {
    const label = labelRef.current;
    if (label === null) return undefined;
    // On its way down, not as `onClick`: React takes a press for a change even if it was prevented,
    // and then misses the first one after `busy`. There from the start: an effect of `busy` is late
    const stop = (e: Event): void => {
      if (label.querySelector('[aria-busy="true"]') === null) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    label.addEventListener('click', stop, true);
    return () => label.removeEventListener('click', stop, true);
  }, []);
  return (
    <label
      ref={labelRef}
      {...lookOf(cx(s['switch'], busy && s['is-busy']), { size, accent, className, style })}
      htmlFor={inputId}
    >
      <input
        {...safeProps(fieldProps(props))}
        {...(checked === undefined ? {} : { checked })}
        {...(busy ? { 'aria-busy': 'true', 'aria-disabled': 'true' } : {})}
        id={inputId}
        type="checkbox"
        // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- チェックボックスは `checked` がそのまま aria-checked になる
        role="switch"
        onChange={(e: { target: EventTarget | null }) => onChange?.(checkedOf(e))}
      />
      <span className={s['switch-track']} />
      {children}
    </label>
  );
}

export type CheckboxProps = Omit<
  SafeProps<'input'>,
  'type' | 'role' | 'checked' | 'onChange' | 'className' | 'size' | 'style'
> &
  LookProps & {
    /** The label. */
    children: ReactNode;
    /** Left out, the browser keeps it: read it from the form, and start it with `defaultChecked`. */
    checked?: boolean | undefined;
    /** Called with whether it is on now. */
    onChange?: ((checked: boolean) => void) | undefined;
  };
export type ChoiceProps = CheckboxProps & {
  /** `radio` for one of several, `checkbox` for any number of them. */
  type: 'radio' | 'checkbox';
};

/** A radio button or a checkbox with its label. Radio buttons of one question share a `name`. */
export function Choice({
  type,
  children,
  checked,
  onChange,
  size,
  accent,
  className,
  style,
  lang,
  title,
  ...props
}: ChoiceProps) {
  return (
    <label {...lookOf(s['option'], { size, accent, className, style })} lang={lang} title={title}>
      <input
        {...safeProps(fieldProps(props))}
        {...(checked === undefined ? {} : { checked })}
        type={type}
        onChange={(e: { target: EventTarget | null }) => onChange?.(checkedOf(e))}
      />
      <span>{children}</span>
    </label>
  );
}

export type ChoicesProps = {
  /** `radiogroup` for radio buttons, `group` for checkboxes. */
  role?: 'group' | 'radiogroup';
  /** The question, for screen readers. */
  label?: string;
  /** Next to each other instead of below. */
  inline?: boolean;
  /** The `Choice` elements. */
  children: ReactNode;
};

/** The choices of one question. */
export function Choices({ role, label, inline = false, children }: ChoicesProps) {
  return (
    <div className={cx(s['options'], inline && s['is-inline'])} role={role} aria-label={label}>
      {children}
    </div>
  );
}
