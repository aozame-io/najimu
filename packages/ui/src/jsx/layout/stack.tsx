/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeProps, type SafeProps } from '#core/internal';

import { cx } from '../../shared/dom';

import s from './stack.module.css';

export type StackProps = SafeProps<'div'> & {
  /** Side by side, on to the next line when there is no room. */
  row?: boolean;
  /** The space between: tokens. */
  gap?: 's' | 'm' | 'l' | 'xl';
  /** In a row: where what is in it goes. `between` pushes the first and the last to the edges. */
  align?: 'start' | 'center' | 'between' | 'end';
};

/** Things below or beside each other, evenly spaced. Nothing else sets a margin. */
export function Stack({
  row = false,
  gap = 'l',
  align = 'start',
  className,
  ...props
}: StackProps) {
  return (
    <div
      {...safeProps(props)}
      className={cx(
        s['stack'],
        row && s['is-row'],
        gap !== 'l' && s[`is-${gap}`],
        align !== 'start' && s[`is-${align}`],
        className,
      )}
    />
  );
}
