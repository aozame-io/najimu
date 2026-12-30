/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useId } from '#jsx';

import { parseCode } from '../../shared/colorSpaces';
import { cx } from '../../shared/dom';
import { useOwn } from '../lib/useOwn';
import { AUTO } from '../overlays/popup';
import { usePopover } from '../overlays/usePopover';
import { ColorGroup, type ColorGroupProps } from './colorParts';

import m from '../../shared/motion.module.css';
import s from './colorPopover.module.css';

export type ColorPopoverProps = Omit<ColorGroupProps, 'className' | 'style'> & {
  /** Shows the label on the button, before the color. Else it is only said. */
  labelled?: boolean;
  /** The side of the button that the panel lines up with. */
  align?: 'start' | 'center' | 'end';
};

/**
 * A small button with the color and its code that opens the picker beside it: for a form or a row
 * of settings, where an open picker has no room. Escape or a press elsewhere closes it.
 */
export function ColorPopover(props: ColorPopoverProps) {
  const { label, labelled = false, align = 'start', children, ...rest } = props;
  const { defaultValue: _default, ...group } = rest;
  const { value, change, ref: outer } = useOwn(props, '#000000');
  const id = useId();
  const { ref, wasOpen } = usePopover(align);
  const given = parseCode(value) ?? '#000000';
  const code = group.alpha === true ? given : given.slice(0, 7);
  // The browser opens it, gives the focus back, and tells screen readers that the button opens it
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span ref={outer} className={s['anchor']}>
      <button {...opener} className={s['opener']} type="button" aria-label={`${label}: ${code}`}>
        {labelled ? <span>{label}</span> : null}
        <span className={s['chip']}>
          <span className={s['fill']} style={{ background: code }} />
        </span>
        <span className={s['code']}>{code}</span>
      </button>
      <div
        {...AUTO}
        ref={ref}
        className={cx(s['panel'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={label}
      >
        <ColorGroup {...group} value={value} onChange={change} label={label}>
          {wasOpen ? children : null}
        </ColorGroup>
      </div>
    </span>
  );
}
