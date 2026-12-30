/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useId, useState } from '#jsx';

import { hexOf, hsvOf, parseHex, type Hsv } from '../../shared/color';
import { TextField } from '../forms/field';
import { FormValue } from '../forms/formValue';
import { inputOf, type FieldEvent } from '../forms/input';
import { ariaBool } from '../lib/aria';
import { useLocale } from '../lib/context';
import { dataOf, useFieldFocus, type FieldFocus } from '../lib/fieldFocus';
import { useOwn } from '../lib/useOwn';
import { enCommon } from '../words/wordsCommon';

import s from './colorPicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

type Swatches = readonly { value: string; title: string }[];
export type ColorPickerProps = FieldFocus & {
  /** What the color is for, for screen readers. */
  label: string;
  /** As `#5b5bd6`. Left out, the control keeps it itself. */
  value?: string;
  /** The color at first, where the app does not keep it. Left out, black, as in HTML. */
  defaultValue?: string;
  /** Another color was chosen. Called with it as `#rrggbb`, and with two more digits when it is not solid. */
  onChange?: ((value: string) => void) | undefined;
  /** The names of the parts: `{ h: 'Hue', s: 'Saturation', v: 'Brightness', hex: 'Hex' }`. */
  partLabels?: { h: string; s: string; v: string; hex: string };
  /** For the digits that screen readers hear: `ar-EG`. */
  locale?: string;
  /** Colors to take at once, such as those of the brand. */
  swatches?: Swatches;
  /** Its name in a form that is sent. */
  name?: string;
};

const NONE: Swatches = [];
const PARTS = ['h', 's', 'v'] as const;
const MAX = { h: 360, s: 100, v: 100 };
const STOPS = [0, 1, 2, 3, 4, 5, 6];

/** Any color, by its hue, saturation and brightness, or by its code. */
export function ColorPicker(props: ColorPickerProps) {
  const { label, partLabels, locale: own, swatches = NONE, name } = props;
  const { value, change, ref } = useOwn(props, '#000000');
  useFieldFocus(props, ref);
  const locale = useLocale(own);
  const words = useWords();
  const names = partLabels ?? {
    h: words.hue,
    s: words.saturation,
    v: words.brightness,
    hex: words.colorCode,
  };
  const id = useId();
  /** What the sliders say. A gray has no hue and black no saturation, but they stay where they are. */
  const [moved, setMoved] = useState<Hsv | undefined>(undefined);
  const [typed, setTyped] = useState<string | undefined>(undefined);
  const color = parseHex(value) ?? '#000000';
  const hsv = moved !== undefined && hexOf(moved) === color ? moved : hsvOf(color);
  const numbers = {
    turn: new Intl.NumberFormat(locale, { style: 'unit', unit: 'degree', unitDisplay: 'narrow' }),
    share: new Intl.NumberFormat(locale, { style: 'unit', unit: 'percent' }),
  };
  /** The colors along a slider. */
  const along = (part: (typeof PARTS)[number]): string[] =>
    STOPS.map((stop) => {
      const at = (stop / 6) * MAX[part];
      return hexOf(part === 'h' ? { h: at, s: 100, v: 100 } : { ...hsv, [part]: at });
    });
  return (
    <div ref={ref} {...dataOf(props)} className={s['picker']} role="group" aria-label={label}>
      <FormValue name={name} value={color} />
      {PARTS.map((part) => (
        <span key={part} className={s['rail']}>
          <svg className={s['track']} aria-hidden="true">
            <linearGradient id={id + part}>
              {along(part).map((stop, i) => (
                <stop
                  key={STOPS[i]}
                  offset={String((STOPS[i] ?? 0) / 6)}
                  style={{ stopColor: stop }}
                />
              ))}
            </linearGradient>
            <rect width="100%" height="100%" fill={`url(#${id + part})`} />
          </svg>
          <input
            className={s['slider']}
            type="range"
            max={MAX[part]}
            value={Math.round(hsv[part])}
            aria-label={names[part]}
            aria-valuetext={numbers[part === 'h' ? 'turn' : 'share'].format(Math.round(hsv[part]))}
            onInput={(e: FieldEvent) => {
              const next = { ...hsv, [part]: Number(inputOf(e)?.value) };
              setMoved(next);
              change(hexOf(next));
            }}
          />
        </span>
      ))}
      <span className={s['code']}>
        <svg className={s['sample']} aria-hidden="true">
          <rect width="100%" height="100%" fill={color} />
        </svg>
        <TextField
          className={s['hex']}
          aria-label={names.hex}
          autoComplete="off"
          dir="ltr"
          invalid={typed !== undefined && parseHex(typed) === undefined}
          value={typed ?? color}
          onInput={(e: FieldEvent) => {
            const text = inputOf(e)?.value ?? '';
            const next = parseHex(text);
            setTyped(text);
            // Three digits may be the first half of six
            if (next !== undefined && text.replace('#', '').length === 6) change(next);
          }}
          onBlur={() => {
            const next = typed === undefined ? undefined : parseHex(typed);
            if (next !== undefined && next !== color) change(next);
            setTyped(undefined);
          }}
        />
      </span>
      {swatches.length === 0 ? null : (
        <span className={s['swatches']}>
          {swatches.map((swatch) => (
            <button
              key={swatch.value}
              className={s['swatch']}
              type="button"
              title={swatch.title}
              aria-label={swatch.title}
              aria-pressed={ariaBool(parseHex(swatch.value) === color)}
              onClick={() => change(parseHex(swatch.value) ?? color)}
            >
              <svg className={s['sample']} aria-hidden="true">
                <rect width="100%" height="100%" fill={swatch.value} />
              </svg>
            </button>
          ))}
        </span>
      )}
    </div>
  );
}
