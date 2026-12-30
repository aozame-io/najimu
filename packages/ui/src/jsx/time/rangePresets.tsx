/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';

import { Button } from '../buttons/button';
import { ariaBool } from '../lib/aria';
import { enActions } from '../words/wordsActions';
import type { DateRange } from './calendar';

import s from './rangePresets.module.css';

const useWords = /* @__PURE__ */ wordsOf(enActions);

export type RangePreset = {
  /** `Last 7 days` */
  label: string;
  /** The first and the last day of the period. */
  value: { start: string; end: string };
};

/** Periods to take with one press, beside the calendar. */
export function RangePresets({
  presets,
  value,
  onChoose,
  children,
}: {
  presets: readonly RangePreset[];
  value: DateRange;
  onChoose: (value: RangePreset['value']) => void;
  children: ReactNode;
}) {
  const words = useWords();
  if (presets.length === 0) return <>{children}</>;
  return (
    <div className={s['sides']}>
      <div className={s['presets']} role="group" aria-label={words.periods}>
        {presets.map(({ label, value: period }) => (
          <Button
            key={label}
            emphasis="quiet"
            className={s['preset']}
            aria-pressed={ariaBool(value.start === period.start && value.end === period.end)}
            onClick={() => onChoose(period)}
          >
            {label}
          </Button>
        ))}
      </div>
      {children}
    </div>
  );
}
