/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useState, type ReactElement } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import type { ChartRow, ChartSeries } from '../shared/data';
import { EventRows } from '../shared/eventLines';
import type { ChartEvent } from '../shared/events';

import s from '../shared/chart.module.css';

type ColumnsProps = {
  label: string;
  data: readonly ChartRow[];
  names: readonly string[];
  series: readonly ChartSeries[];
  /** The numbers as they are written, by row and series. */
  texts: readonly (readonly string[])[];
  notes: readonly (readonly string[])[];
  /** What happened at each row. */
  events: readonly (readonly ChartEvent[])[];
  /** Lines are read at a place, not on a mark. */
  hasLine: boolean;
  renderKey: (row: number, at: number) => ReactElement;
  renderColumn: (row: number) => ReactElement | null;
  onOpen: ((row: ChartRow) => void) | undefined;
};

/** What each framework says of a key. */
type KeyPress = Pick<
  KeyboardEvent,
  'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'preventDefault'
> & { currentTarget: EventTarget | null };

const NONE: readonly never[] = [];

const STEPS: Readonly<Record<string, (at: number, last: number) => number>> = {
  ArrowRight: (at, last) => Math.min(last, at + 1),
  ArrowLeft: (at) => Math.max(0, at - 1),
  Home: () => 0,
  End: (_, last) => last,
};

/** The places along the axis: what is drawn at each, and its numbers on hover. */
export function Columns({
  label,
  data,
  names,
  series,
  texts,
  notes,
  events,
  hasLine,
  renderKey,
  renderColumn,
  onOpen,
}: ColumnsProps) {
  // One stop for the Tab key, however many places there are: the arrows go on from it
  const [stop, setStop] = useState(0);
  const last = names.length - 1;
  const onKeyDown = (event: KeyPress, row: number): void => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const next = STEPS[event.key]?.(row, last);
    if (next === undefined) return;
    event.preventDefault();
    if (!(event.currentTarget instanceof Element)) return;
    const columns = event.currentTarget.parentElement?.parentElement;
    columns?.children[next]?.querySelector('button')?.focus();
  };
  const said = (row: number): string =>
    [
      names[row] ?? '',
      ...(events[row] ?? []).map((event) => event.label),
      ...series.map((one, at) =>
        [one.label, texts[row]?.[at], notes[row]?.[at]].filter(Boolean).join(' '),
      ),
    ].join(', ');
  const isHidden = onOpen === undefined ? undefined : 'true';
  return (
    <div
      className={s['columns']}
      style={styleOf({ '--columns': String(names.length) })}
      {...(onOpen === undefined ? {} : { role: 'group', 'aria-label': label })}
    >
      {names.map((name, row) => (
        <div
          // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
          key={row}
          className={cx(s['column'], hasLine && s['has-line'])}
        >
          {onOpen === undefined ? null : (
            <button
              type="button"
              className={s['press']}
              aria-label={said(row)}
              tabIndex={row === Math.min(stop, last) ? 0 : -1}
              onFocus={() => setStop(row)}
              onKeyDown={(event) => onKeyDown(event, row)}
              onClick={() => {
                const own = data[row];
                if (own !== undefined) onOpen(own);
              }}
            />
          )}
          {renderColumn(row)}
          <div
            className={cx(s['tip-line'], row >= names.length / 2 && s['is-end'])}
            style={styleOf({ '--at': String(row) })}
            aria-hidden={isHidden}
          >
            <div className={s['tip']}>
              {name}
              <EventRows events={events[row] ?? NONE} />
              {series.map(({ key, label: seriesName }, at) => {
                const note = notes[row]?.[at] ?? '';
                return (
                  <div key={key}>
                    {renderKey(row, at)}
                    <span>{seriesName}</span>
                    <b>{texts[row]?.[at]}</b>
                    {note === '' ? null : <span className={s['note']}>{note}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
