/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ArrowDownIcon } from '#icons';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';
import { Button, Highlight, useLocale } from '#ui';
import {
  cx,
  followEnd,
  Icon,
  isBusy,
  isShown,
  MoreRow,
  useKept,
  useNow,
  type Follow,
  type MoreProps,
  type Tone,
} from '#ui/internal';

import { enLogs } from './wordsLogs';

import s from './logView.module.css';

const useWords = /* @__PURE__ */ wordsOf(enLogs);

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export type LogLine = {
  /** Tells the lines apart. */
  id: string;
  /** When, as a clock on the wall shows it: `2026-12-22T09:30:15.120`. */
  at: string;
  /** How serious the line is. It gives the line its color. */
  level?: LogLevel;
  /** The line as it was written. */
  text: string;
  /** What is known beside the text. The line can be opened to read it. */
  fields?: Readonly<Record<string, string | number | boolean | null>>;
};

export type LogViewProps = MoreProps & {
  /** What the lines are of, for screen readers: `Logs of the shop`. */
  label: string;
  /** In the order they are shown. */
  lines: readonly LogLine[];
  /** Words to mark in the lines, as they were searched for. */
  highlight?: string;
  /** Long lines go on below. Else they end at the edge, and are whole when opened. */
  wrap?: boolean;
  /** Stays at the end while new lines come, until the reader scrolls away. For lines with the newest last. */
  follow?: boolean;
  /** The height in pixels. Left out, 360. */
  height?: number;
  /** Shows a button at each field, to look for the lines with the same value. */
  onFind?: ((key: string, value: string) => void) | undefined;
  /** What shows when there is no line, and nothing is loading or failed. */
  empty?: ReactNode;
  /** A locale for the dates, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const TONES: Record<LogLevel, Tone> = {
  trace: 'neutral',
  debug: 'neutral',
  info: 'accent',
  warn: 'warning',
  error: 'danger',
  fatal: 'danger',
};

const dayOf = (line: LogLine | undefined): string | undefined => line?.at.slice(0, 10);

function Fields({
  fields,
  onFind,
}: {
  fields: NonNullable<LogLine['fields']>;
  onFind: LogViewProps['onFind'];
}) {
  const words = useWords();
  return (
    <dl className={s['fields']}>
      {Object.entries(fields).map(([key, value]) => (
        <div key={key} className={s['pair']}>
          <dt>{key}</dt>
          <dd>
            {onFind === undefined ? (
              String(value)
            ) : (
              <button
                type="button"
                className={s['find']}
                title={words.logFind(key, String(value))}
                onClick={() => onFind(key, String(value))}
              >
                {String(value)}
              </button>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The lines that a service writes, each with its time and its level. One can be opened to read all that
 * is known of it. Lines out of sight are on the page, so the search of the browser finds them: show some
 * thousand, and load older ones with `onLoadMore`.
 */
export function LogView({
  label,
  lines,
  highlight = '',
  wrap = false,
  follow = false,
  height = 360,
  onFind,
  empty,
  className,
  locale: ownLocale,
  ...more
}: LogViewProps) {
  const words = useWords();
  const locale = useLocale(ownLocale);
  const boxRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<Follow | null>(null);
  const [isAway, setIsAway] = useState(false);
  useEffect(() => {
    if (!follow || boxRef.current === null) return undefined;
    const following = followEnd(boxRef.current, setIsAway);
    followRef.current = following;
    return () => {
      following.stop();
      setIsAway(false);
    };
  }, [follow]);
  const days = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const hasDays = dayOf(lines[0]) !== dayOf(lines.at(-1));
  // New lines come all the time: those that are there already are left alone
  const kept = useKept();
  const now = useNow(onFind);
  const find =
    onFind === undefined
      ? undefined
      : (key: string, value: string): void => now.current?.(key, value);
  const lineOf = (line: LogLine): ReactNode => (
    <>
      <time className={s['time']} dateTime={line.at}>
        {line.at.slice(11)}
      </time>{' '}
      {line.level === undefined ? null : (
        <>
          <span className={s['level']}>{line.level}</span>{' '}
        </>
      )}
      <span className={s['text']}>
        {highlight === '' ? line.text : <Highlight query={highlight}>{line.text}</Highlight>}
      </span>
    </>
  );
  return (
    <div className={cx(s['view'], className)}>
      <div
        ref={boxRef}
        className={cx(s['box'], wrap && s['is-wrapped'])}
        role="region"
        aria-label={label}
        aria-busy={isBusy(more) ? 'true' : undefined}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- can be scrolled with the keyboard too
        tabIndex={0}
        style={{ height: `${String(height)}px` }}
      >
        {lines.length === 0 && !isBusy(more) && !isShown(more.error) && isShown(empty) ? (
          <div className={s['empty']}>{empty}</div>
        ) : null}
        <ul className={s['lines']} aria-label={label}>
          {lines.map((line, at) => {
            const { id, at: time, level, text, fields } = line;
            const day =
              hasDays && dayOf(line) !== dayOf(lines[at - 1])
                ? days.format(new Date(`${time.slice(0, 10)}T00:00:00Z`))
                : undefined;
            const about = fields === undefined ? [undefined] : Object.entries(fields).flat();
            const from = [time, level, text, highlight, day, find === undefined, ...about];
            return kept(id, from, () => (
              <li className={cx(s['line'], level !== undefined && s[`is-${TONES[level]}`])}>
                {day === undefined ? null : <div className={s['day']}>{day}</div>}
                {fields === undefined ? (
                  <div className={s['row']}>{lineOf(line)}</div>
                ) : (
                  <details>
                    <summary className={s['row']}>{lineOf(line)}</summary>
                    <Fields fields={fields} onFind={find} />
                  </details>
                )}
              </li>
            ));
          })}
        </ul>
        <MoreRow {...more} count={lines.length} />
      </div>
      {isAway ? (
        <Button className={s['to-end']} onClick={() => followRef.current?.toEnd()}>
          <Icon name={ArrowDownIcon} />
          {words.logToEnd}
        </Button>
      ) : null}
    </div>
  );
}
