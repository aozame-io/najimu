/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, ZoomOutIcon } from '#icons';
import { useEffect, useId, useState } from '#jsx';
import { Button, FormField, IconButton, TextField, useLocale } from '#ui';
import {
  ariaBool,
  AUTO,
  cx,
  Icon,
  inputOf,
  useOwn,
  usePopover,
  type FieldEvent,
} from '#ui/internal';

import {
  besideRange,
  durationText,
  lengthOf,
  rangeText,
  timeRangeOf,
  wallTime,
  widerRange,
  type FixedRange,
  type TimeRange,
} from './timeRanges';
import { enTimeRange } from './wordsWatch';

import s from './timeRangePicker.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTimeRange);

export type TimeRangePickerProps = {
  /** The span that is shown. Left out, the control keeps it itself. */
  value?: TimeRange;
  /** The span at first, where the app does not keep it. Left out, the last hour. */
  defaultValue?: TimeRange;
  /** Another span was chosen. */
  onChange?: ((value: TimeRange) => void) | undefined;
  /** The spans up to now to choose with one press, as durations of ISO 8601. Left out, from 15 minutes to 30 days. */
  lasts?: readonly string[];
  /** The time zone that the times are of, such as `Asia/Tokyo`. Left out, that of the browser. */
  timeZone?: string;
  /** A locale for the times, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page. */
  className?: string | undefined;
};

const HOUR: TimeRange = { last: 'PT1H' };
const LASTS = ['PT15M', 'PT1H', 'PT4H', 'PT12H', 'P1D', 'P2D', 'P7D', 'P30D'] as const;

/** What a field for a date and a time takes: without seconds that are zero. */
const typed = (wall: string): string => (wall.endsWith(':00') ? wall.slice(0, 16) : wall);

/** What to begin with from a last while: nobody types its seconds. */
const wholeMinutes = ({ from, to }: FixedRange): FixedRange => ({
  from: from.slice(0, 16),
  to: to.slice(0, 16),
});

/** The browser takes no seconds unless they are asked for. */
const stepOf = (wall: string): string => (typed(wall).length > 16 ? '1' : '60');

/** The fields for a span of one's own. Drawn anew each time the panel opens. */
function OwnRange({ range, onApply }: { range: FixedRange; onApply: (range: FixedRange) => void }) {
  const words = useWords();
  const [from, setFrom] = useState(typed(range.from));
  const [to, setTo] = useState(typed(range.to));
  const [wasSent, setWasSent] = useState(false);
  const isTurned = from !== '' && to !== '' && lengthOf({ from, to }) <= 0;
  return (
    <form
      className={s['own']}
      onSubmit={(event: { preventDefault: () => void }) => {
        event.preventDefault();
        setWasSent(true);
        if (from !== '' && to !== '' && !isTurned) onApply({ from, to });
      }}
    >
      <FormField label={words.rangeFrom}>
        {(control) => (
          <TextField
            {...control}
            type="datetime-local"
            step={stepOf(range.from)}
            required
            value={from}
            onInput={(event: FieldEvent) => setFrom(inputOf(event)?.value ?? '')}
          />
        )}
      </FormField>
      <FormField label={words.rangeTo} error={wasSent && isTurned ? words.rangeTurned : undefined}>
        {(control) => (
          <TextField
            {...control}
            type="datetime-local"
            step={stepOf(range.to)}
            required
            value={to}
            onInput={(event: FieldEvent) => setTo(inputOf(event)?.value ?? '')}
          />
        )}
      </FormField>
      <Button type="submit" emphasis="strong">
        {words.rangeApply}
      </Button>
    </form>
  );
}

/**
 * The span of time that all of a dashboard shows: the last while up to now, or from one time to
 * another. The buttons beside it go to the span before and after, and make it twice as long.
 */
export function TimeRangePicker(props: TimeRangePickerProps) {
  const { lasts = LASTS, timeZone, className } = props;
  const words = useWords();
  const locale = useLocale(props.locale);
  const id = useId();
  const { value, change, ref } = useOwn<TimeRange>(props, HOUR);
  const { ref: panelRef, isOpen, wasOpen } = usePopover('start');
  const [opened, setOpened] = useState(0);
  // The clock is not known on a server: until the page is there, the year is always written
  const [year, setYear] = useState(0);
  useEffect(() => setYear(new Date().getFullYear()), []);
  useEffect(() => (isOpen ? () => setOpened((count) => count + 1) : undefined), [isOpen]);
  const nowIn = (): FixedRange => timeRangeOf(value, timeZone === undefined ? {} : { timeZone });
  const choose = (range: TimeRange): void => {
    change(range);
    panelRef.current?.hidePopover();
  };
  const opener: Record<string, string> = { command: 'toggle-popover', commandfor: id };
  const nameOf = (last: string): string => words.rangeLast(durationText(last, locale));
  const text = value.last === undefined ? rangeText(value, locale, year) : nameOf(value.last);
  return (
    <div
      ref={ref}
      className={cx(s['picker'], className)}
      role="group"
      aria-label={words.rangeTitle}
    >
      <IconButton
        size="s"
        icon={<ChevronLeftIcon />}
        label={words.rangeBack}
        onClick={() => change(besideRange(nowIn(), -1))}
      />
      <span className={s['main']}>
        <Button {...opener} aria-label={`${words.rangeTitle}: ${text}`}>
          <Icon name={ClockIcon} />
          {text}
        </Button>
        <div
          {...AUTO}
          ref={panelRef}
          id={id}
          role="dialog"
          aria-label={words.rangeTitle}
          className={s['panel']}
        >
          {wasOpen ? (
            <div key={`${String(opened)} ${JSON.stringify(value)}`} className={s['sides']}>
              <div className={s['lasts']}>
                {lasts.map((last) => (
                  <Button
                    key={last}
                    emphasis="quiet"
                    className={s['last']}
                    aria-pressed={ariaBool(value.last === last)}
                    onClick={() => choose({ last })}
                  >
                    {nameOf(last)}
                  </Button>
                ))}
              </div>
              <OwnRange
                range={value.last === undefined ? value : wholeMinutes(nowIn())}
                onApply={choose}
              />
            </div>
          ) : null}
        </div>
      </span>
      <IconButton
        size="s"
        icon={<ChevronRightIcon />}
        label={words.rangeForward}
        // The last while ends now: nothing is after it
        disabled={value.last !== undefined}
        onClick={() => change(besideRange(nowIn(), 1))}
      />
      <IconButton
        size="s"
        icon={<ZoomOutIcon />}
        label={words.rangeWider}
        onClick={() => change(widerRange(nowIn(), wallTime(new Date(), timeZone)))}
      />
    </div>
  );
}
