/** The sizes of the controls. They are done in CSS (./look.module.css): nothing is read or drawn for them. */
import { cx } from './dom';

import s from './look.module.css';

export type Size = 's' | 'm' | 'l';

/** The class of a size. `m` is how a control is without one. */
export const sizeClass = (size: Size | undefined): string | undefined =>
  size === undefined || size === 'm' ? undefined : cx(s['look'], s[`is-${size}`]);
