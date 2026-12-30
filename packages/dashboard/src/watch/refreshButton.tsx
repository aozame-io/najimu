/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ReloadIcon } from '#icons';
import { useEffect, useRef } from '#jsx';
import { IconButton, Select, useLocale } from '#ui';
import { cx, useOwn } from '#ui/internal';

import { durationMs, durationText } from './timeRanges';
import { enRefresh } from './wordsWatch';

import s from './refreshButton.module.css';

const useWords = /* @__PURE__ */ wordsOf(enRefresh);

export type RefreshButtonProps = {
  /** Fetch the numbers again. Called for a press, and by itself after each `value`. */
  onRefresh: () => void;
  /** The numbers are on their way: the button turns, and nothing more is asked for until they are there. */
  loading?: boolean;
  /** How often it refreshes by itself, as a duration of ISO 8601: `PT30S`. `null` for never. Left out, the control keeps it itself. */
  value?: string | null;
  /** The same at first, where the app does not keep it. Left out, never. */
  defaultValue?: string | null;
  /** Another interval was chosen: `null` for never. */
  onChange?: ((value: string | null) => void) | undefined;
  /** What there is to choose. Left out, from 10 seconds to 15 minutes. */
  intervals?: readonly string[];
  /** A locale for the times, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page. */
  className?: string | undefined;
};

const INTERVALS = ['PT10S', 'PT30S', 'PT1M', 'PT5M', 'PT15M'] as const;

/** Not more often than this, whatever is asked for: a server is at the other end. */
const LEAST = 1000;

/**
 * Fetches the numbers of a dashboard again, for a press or by itself. A page that nobody sees asks for
 * nothing: when it is seen again it refreshes at once, if it is time.
 */
export function RefreshButton(props: RefreshButtonProps) {
  const { onRefresh, loading = false, intervals = INTERVALS, className } = props;
  const words = useWords();
  const locale = useLocale(props.locale);
  const { value, change, ref } = useOwn<string | null>(props, null);
  const every = value === null ? null : Math.max(LEAST, durationMs(value));
  const nowRef = useRef({ onRefresh, loading });
  const lastRef = useRef(0);
  useEffect(() => {
    // What came counts from when it was there, so that a slow server has time to rest
    if (nowRef.current.loading && !loading) lastRef.current = Date.now();
    nowRef.current = { onRefresh, loading };
  });
  useEffect(() => {
    if (every === null) return undefined;
    lastRef.current = Date.now();
    const look = (): void => {
      if (document.hidden || nowRef.current.loading) return;
      if (Date.now() - lastRef.current < every) return;
      lastRef.current = Date.now();
      nowRef.current.onRefresh();
    };
    const timer = setInterval(look, LEAST);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [every]);
  const known = value === null || intervals.includes(value) ? intervals : [value, ...intervals];
  return (
    <div ref={ref} className={cx(s['refresh'], className)}>
      <IconButton
        size="s"
        icon={<ReloadIcon />}
        label={words.refresh}
        busy={loading}
        onClick={() => {
          lastRef.current = Date.now();
          onRefresh();
        }}
      />
      <Select
        aria-label={words.refreshEvery}
        title={words.refreshEvery}
        value={value ?? ''}
        onChange={(event: { currentTarget: unknown }) => {
          const { currentTarget: select } = event;
          if (select instanceof HTMLSelectElement)
            change(select.value === '' ? null : select.value);
        }}
      >
        <option value="">{words.refreshOff}</option>
        {known.map((interval) => (
          <option key={interval} value={interval}>
            {durationText(interval, locale)}
          </option>
        ))}
      </Select>
    </div>
  );
}
