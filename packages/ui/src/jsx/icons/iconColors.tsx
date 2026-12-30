/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { PaletteIcon } from '#icons';
import { useId } from '#jsx';

import { parseCode } from '../../shared/colorSpaces';
import { cx } from '../../shared/dom';
import { ColorInput } from '../color/colorInput';
import { ColorGroup, ColorSlider } from '../color/colorParts';
import { ColorPlane } from '../color/colorSurface';
import type { ColorSwatch } from '../color/colorSwatches';
import { AUTO } from '../overlays/popup';
import { usePopover } from '../overlays/usePopover';
import { Icon } from './icon';
import { ICON_COLORS, TEXT_COLOR } from './iconList';
import { enIcons } from './wordsIcons';

import m from '../../shared/motion.module.css';
import p from '../color/colorPopover.module.css';
import s from './iconPicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enIcons);

const isSame = (a: string, b: string): boolean => (parseCode(a) ?? a) === (parseCode(b) ?? b);

/** The button with a panel to make any color in. */
function OtherColor({
  color,
  isOn,
  onColor,
}: Pick<Props, 'color' | 'onColor'> & { isOn: boolean }) {
  const { otherColor } = useWords().iconPicker;
  const id = useId();
  const { ref, wasOpen } = usePopover('end');
  // The browser opens it, gives the focus back, and tells screen readers that the button opens it
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  return (
    <span className={p['anchor']}>
      <button
        {...opener}
        className={cx(s['other'], isOn && s['is-on'])}
        type="button"
        title={otherColor}
        aria-label={isOn ? `${otherColor}: ${color}` : otherColor}
      >
        <span className={s['chip']} style={isOn ? { backgroundColor: color } : {}}>
          {isOn ? null : <Icon name={PaletteIcon} size="s" />}
        </span>
      </button>
      <div
        {...AUTO}
        ref={ref}
        className={cx(p['panel'], m['pops'])}
        id={id}
        role="dialog"
        aria-label={otherColor}
      >
        <ColorGroup
          label={otherColor}
          value={parseCode(color) ?? ICON_COLORS[0].value}
          onChange={onColor}
        >
          {wasOpen ? (
            <>
              <ColorPlane />
              <ColorSlider channel="hue" />
              <ColorInput />
            </>
          ) : null}
        </ColorGroup>
      </div>
    </span>
  );
}

type Props = {
  /** As it was given: a code, any other CSS color, or `TEXT_COLOR`. */
  color: string;
  onColor: (color: string) => void;
  swatches: readonly ColorSwatch[];
  anyColor: boolean;
};

/** The colors of the icon picker: that of the text, a few to take with one press, and any other. */
export function IconColors({ color, onColor, swatches, anyColor }: Props) {
  const words = useWords().iconPicker;
  const name = useId();
  const all = [{ value: TEXT_COLOR, title: words.textColor }, ...swatches];
  const isListed = all.some(({ value }) => isSame(value, color));
  return (
    <div className={s['colors']}>
      <span className={s['swatches']} role="radiogroup" aria-label={words.color}>
        {all.map(({ value, title }) => (
          <label key={value} className={s['swatch']} title={title}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={isSame(value, color)}
              aria-label={title}
              onChange={() => onColor(value)}
            />
            <span className={s['chip']} style={{ backgroundColor: value }} />
          </label>
        ))}
      </span>
      {anyColor ? <OtherColor color={color} isOn={!isListed} onColor={onColor} /> : null}
    </div>
  );
}
