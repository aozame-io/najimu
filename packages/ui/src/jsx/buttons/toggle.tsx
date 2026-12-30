/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useId, useLayoutEffect, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { slideMark } from '../../shared/motion';
import { ariaBool } from '../lib/aria';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { lookOf, type LookProps } from '../lib/look';
import { useOwn } from '../lib/useOwn';
import { Button, type ButtonProps } from './button';

import s from './toggle.module.css';

export type ToggleButtonProps = Omit<
  ButtonProps,
  'emphasis' | 'tone' | 'onChange' | 'opens' | 'closes'
> & {
  /** As in `Button`, while it is not pressed. */
  emphasis?: 'normal' | 'quiet';
  /** Whether it is on. */
  pressed: boolean;
  /** It was pressed. Called with whether it is on now. */
  onChange: (pressed: boolean) => void;
};

/** A button that stays pressed. Its label says the same in both states: `Bold`, not `Bold is off`. */
export function ToggleButton({ pressed, onChange, className, ...props }: ToggleButtonProps) {
  return (
    <Button
      {...props}
      className={cx(s['toggle'], className)}
      aria-pressed={ariaBool(pressed)}
      onClick={() => onChange(!pressed)}
    />
  );
}

export type SegmentedControlProps<Id extends string = string> = LookProps &
  FieldFocus & {
    /** What is chosen, for screen readers. */
    label: string;
    /** What can be chosen, in this order. */
    items: readonly { id: Id; title: ReactNode; disabled?: boolean }[];
    /** The id of what is chosen. Left out, the control keeps it itself. */
    value?: Id | undefined;
    /** What is chosen at first, where the app does not keep it. */
    defaultValue?: Id | undefined;
    /** Something else was chosen. */
    onChange?: ((value: Id) => void) | undefined;
    /** The name in the form that is sent. Without one it is not sent. */
    name?: string;
    disabled?: boolean;
  };

/**
 * One of a few, all in sight, that takes effect at once. They are radio buttons: the Tab key goes to
 * the chosen one, the arrows choose. To switch between views use `Tabs`, for more than five `Select`.
 */
export function SegmentedControl<Id extends string>(props: SegmentedControlProps<Id>) {
  const { label, items, name, disabled: isOff = false } = props;
  const { size, accent, className, style } = props;
  const { value, change, ref } = useOwn<Id | undefined, Id>(props, undefined);
  useFieldFocus(props, ref);
  const ownName = useId();
  // The browser has checked what was pressed. Where the app does not take it, hono/jsx leaves that
  useLayoutEffect(() => {
    ref.current?.querySelectorAll('input').forEach((radio) => {
      const isOn = radio.value === value;
      if (radio.checked !== isOn) radio.checked = isOn;
    });
  });
  useLayoutEffect(() => {
    const title = ref.current?.querySelector('input:checked + span');
    if (ref.current !== null && title) slideMark(ref.current, title);
  }, [value, ref]);
  return (
    <span
      ref={ref}
      {...dataOf(props)}
      {...lookOf(s['segments'], { size, accent, className, style })}
      role="radiogroup"
      aria-label={label}
    >
      {items.map(({ id, title, disabled = false }) => (
        <label key={id} className={s['segment']}>
          <input
            type="radio"
            // Radio buttons are one group by their name. Without a name of the app's, they get one,
            // and belong to no form (a `form` that is not there), so that nothing is sent
            name={name ?? ownName}
            form={name === undefined ? ownName : undefined}
            value={id}
            checked={id === value}
            disabled={isOff || disabled}
            onChange={() => change(id)}
          />
          <span className={s['title']}>{title}</span>
        </label>
      ))}
    </span>
  );
}
