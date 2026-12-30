/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { CheckIcon } from '#icons';

import { inkOn, parseCode } from '../../shared/colorSpaces';
import { cx } from '../../shared/dom';
import { radioForKey } from '../../shared/keys';
import { sizeClass, type Size } from '../../shared/look';
import type { FieldKeyEvent } from '../forms/input';
import { Icon } from '../icons/icon';
import { ariaBool } from '../lib/aria';
import { useColor, type OwnColor } from './colorState';

import s from '../../shared/colorSwatches.module.css';

export type ColorSwatch = { value: string; title: string };
export type ColorSwatchesProps = OwnColor & {
  /** What the colors are for, or what they are: `Label color`, `Brand colors`. */
  label: string;
  /** The colors, each with a name that is said and shown on hover: `{ value: '#0f7b4d', title: 'Green' }`. */
  swatches: readonly ColorSwatch[];
  /** `s` for a narrow bar. A finger gets larger ones. */
  size?: Size | undefined;
};

/**
 * A few colors to take with one press: for a label, a calendar, the colors of a brand. The one that
 * is chosen has a check mark. The Tab key comes to it once, the arrow keys go through the colors.
 * Alone, it is the whole picker; in a `ColorGroup` the other parts go on from the color taken.
 */
export function ColorSwatches({ label, swatches, size, ...given }: ColorSwatchesProps) {
  const { code, setCode } = useColor(given);
  const chosen = swatches.findIndex((swatch) => parseCode(swatch.value) === code);
  const onKey = (e: FieldKeyEvent): void => {
    const next = radioForKey(e);
    if (next !== undefined) setCode(swatches[next]?.value ?? code);
  };
  return (
    <span className={cx(s['swatches'], sizeClass(size))} role="radiogroup" aria-label={label}>
      {swatches.map((swatch, i) => (
        <button
          key={swatch.value}
          className={s['swatch']}
          type="button"
          role="radio"
          title={swatch.title}
          aria-label={swatch.title}
          aria-checked={ariaBool(i === chosen)}
          tabIndex={i === Math.max(chosen, 0) ? 0 : -1}
          onClick={() => setCode(swatch.value)}
          onKeyDown={onKey}
        >
          <span
            className={s['color']}
            style={{ background: swatch.value, color: inkOn(swatch.value) }}
          >
            {i === chosen ? <Icon name={CheckIcon} size="s" /> : null}
          </span>
        </button>
      ))}
    </span>
  );
}
