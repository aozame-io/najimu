/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import s from './formValue.module.css';

type FormValueProps = {
  name: string | undefined;
  value: string | readonly string[];
  disabled?: boolean | undefined;
  /**
   * The form is not sent while there is no value. The browser says so at the control, which it finds as
   * the first `combobox` beside this.
   */
  required?: boolean;
};

/** The browser goes to the field that is missing: on to what the user knows as the field. */
function toControl({ currentTarget }: { currentTarget: unknown }): void {
  if (!(currentTarget instanceof Element)) return;
  currentTarget.parentElement?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
}

/** What a control that is no field of the browser sends with its form: a hidden field for each value. */
export function FormValue({ name, value, disabled = false, required = false }: FormValueProps) {
  const values = typeof value === 'string' ? [value] : value;
  // The browser checks no field of `type="hidden"`
  if (required && !disabled && values.every((one) => one === ''))
    return (
      <input
        key="missing"
        className={s['missing']}
        type="text"
        name={name}
        required
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        onFocus={toControl}
      />
    );
  if (name === undefined) return null;
  return (
    <>
      {values.map((one) => (
        <input key={one} type="hidden" name={name} value={one} disabled={disabled} />
      ))}
    </>
  );
}
