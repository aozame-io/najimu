/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import type { ReactNode } from '#jsx';
import { FormField, NumberField, Select, Switch, TextField, type FormControl } from '#ui';
import { type FieldEvent, inputOf } from '#ui/internal';

import type { WidgetField } from './widgetTypes';
import type { WidgetValue } from './widgetValues';

/** A number that is typed: while the field is empty, or has only a sign, nothing changes. */
export function NumberInput({
  label,
  hint,
  value,
  onChange,
  ...limits
}: {
  label: string;
  hint?: ReactNode;
  value: number | undefined;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <FormField label={label} hint={hint}>
      {(control: FormControl) => (
        <NumberField
          {...control}
          {...limits}
          value={value === undefined ? '' : String(value)}
          onInput={(e: FieldEvent) => {
            const next = inputOf(e)?.valueAsNumber;
            if (next !== undefined && Number.isFinite(next)) onChange(next);
          }}
        />
      )}
    </FormField>
  );
}

export function TextInput(props: {
  label: string;
  hint?: ReactNode;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const { label, hint, value, placeholder, onChange } = props;
  return (
    <FormField label={label} hint={hint}>
      {(control: FormControl) => (
        <TextField
          {...control}
          autoComplete="off"
          value={value}
          {...(placeholder !== undefined && { placeholder })}
          onInput={(e: FieldEvent) => onChange(inputOf(e)?.value ?? '')}
        />
      )}
    </FormField>
  );
}

/** The control for one of the fields that an app asks for. */
export function WidgetFieldInput({
  field,
  value,
  onChange,
}: {
  field: WidgetField;
  value: WidgetValue | undefined;
  onChange: (value: WidgetValue) => void;
}) {
  const { label, hint, type } = field;
  if (type === 'switch')
    return (
      <Switch checked={value === true} onChange={onChange}>
        {label}
      </Switch>
    );
  if (type === 'number') {
    const { min, max, step } = field;
    return (
      <NumberInput
        label={label}
        hint={hint}
        value={typeof value === 'number' ? value : undefined}
        onChange={onChange}
        {...(min !== undefined && { min })}
        {...(max !== undefined && { max })}
        {...(step !== undefined && { step })}
      />
    );
  }
  if (type === 'text')
    return <TextInput label={label} hint={hint} value={String(value ?? '')} onChange={onChange} />;
  return (
    <FormField label={label} hint={hint}>
      {(control: FormControl) => (
        <Select
          {...control}
          value={String(value ?? '')}
          onChange={(e: FieldEvent) => {
            const el = e.currentTarget;
            if (el instanceof HTMLSelectElement) onChange(el.value);
          }}
        >
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      )}
    </FormField>
  );
}
