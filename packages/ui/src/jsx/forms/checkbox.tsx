/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { Choice, type CheckboxProps } from './field';

/** A checkbox with its text: `Choice` with the `type` that its name says. */
export function Checkbox(props: CheckboxProps) {
  return <Choice {...props} type="checkbox" />;
}

/** A radio button with its text: `Choice` with the `type` that its name says. Give those of one question the same `name`. */
export function Radio(props: CheckboxProps) {
  return <Choice {...props} type="radio" />;
}
