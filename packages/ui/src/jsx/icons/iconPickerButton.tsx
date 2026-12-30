/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { AppsIcon } from '#icons';
import { useEffect, useId, useRef, useState } from '#jsx';

import { cx } from '../../shared/dom';
import { IconButton } from '../buttons/button';
import type { Look } from '../lib/look';
import { AUTO, holdPopover } from '../overlays/popup';
import type { IconValue } from './iconList';
import { IconPicker, type IconPickerProps } from './iconPicker';
import { PickedIcon } from './pickedIcon';
import { enIcons } from './wordsIcons';

import m from '../../shared/motion.module.css';
import e from '../emoji/emojiPicker.module.css';
import s from './iconPicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enIcons);

export type IconPickerButtonProps = Omit<IconPickerProps, 'autoFocus' | 'className' | 'style'> &
  Look & {
    /** The side of the button that the picker lines up with. */
    align?: 'start' | 'center' | 'end';
    disabled?: boolean;
  };

/**
 * A button with the chosen icon on it that opens the icon picker: before the name of a folder or a
 * project, or in a form. A press on an icon closes it; the style and the color can be tried before.
 */
export function IconPickerButton({
  value,
  defaultValue,
  onChange,
  onPick,
  label,
  align = 'start',
  disabled = false,
  size,
  accent,
  ...picker
}: IconPickerButtonProps) {
  const words = useWords().iconPicker;
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [own, setOwn] = useState<IconValue | undefined>(defaultValue);
  const now = value === undefined ? own : (value ?? undefined);
  useEffect(
    () => (ref.current === null ? undefined : holdPopover(ref.current, align, setIsOpen)),
    [align],
  );
  const name = label ?? words.icon;
  // The browser opens it, gives the focus back, and tells screen readers that the button opens it
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span className={e['anchor']}>
      <IconButton
        {...opener}
        icon={now === undefined ? <AppsIcon /> : <PickedIcon {...now} />}
        label={name}
        size={size}
        accent={accent}
        disabled={disabled}
      />
      <div
        {...AUTO}
        ref={ref}
        className={cx(e['pop'], s['pop'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={name}
      >
        {isOpen ? (
          <IconPicker
            {...picker}
            label={name}
            value={now ?? null}
            autoFocus
            onChange={(next) => {
              setOwn(next);
              onChange?.(next);
            }}
            onPick={(next) => {
              ref.current?.hidePopover();
              onPick?.(next);
            }}
          />
        ) : null}
      </div>
    </span>
  );
}
