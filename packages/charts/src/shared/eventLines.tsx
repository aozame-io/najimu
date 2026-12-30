/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { cx, styleOf } from './cx';
import { colorOf } from './data';
import { labelsOf, type ChartEvent } from './events';

import s from './chart.module.css';

/** The color of an event, where it has its own. */
const colorStyle = ({ color }: ChartEvent): Record<string, string> =>
  color === undefined ? {} : { '--mark': colorOf(color, 0) };

const short = (value: number): number => Number(value.toFixed(2));

/** The lines, and above the plot their names: each on the side of its line with more room until the next. */
export function EventLines({ events }: { events: readonly (readonly ChartEvent[])[] }) {
  const lines = events.flatMap((own, row) => {
    const [first] = own;
    if (first === undefined) return [];
    const left = short(((row + 0.5) / events.length) * 100);
    return [{ left, label: labelsOf(own), style: colorStyle(first) }];
  });
  const rooms = [...lines, { left: 100 }].map(({ left: to }, at) => {
    const from = lines[at - 1]?.left ?? 0;
    return { from, size: short(to - from) };
  });
  const isBefore = (at: number): boolean => (rooms[at]?.size ?? 0) > (rooms[at + 1]?.size ?? 0);
  return (
    <div className={s['events']} aria-hidden="true">
      {lines.map(({ left, style }) => (
        <span key={left} className={s['event']} style={styleOf({ left: `${left}%`, ...style })} />
      ))}
      {rooms.map(({ from, size }, at) => {
        // That of the line at its start, that of the line at its end, or both: then they share it
        const [start, end] = [lines[at - 1], lines[at]];
        const first = start === undefined || isBefore(at - 1) ? null : start.label;
        const last = end === undefined || !isBefore(at) ? null : end.label;
        if (first === null && last === null) return null;
        return (
          <span
            key={from}
            className={cx(s['event-names'], first !== null && last !== null && s['are-two'])}
            style={{ left: `${from}%`, width: `${size}%` }}
          >
            {first === null ? null : <span>{first}</span>}
            {last === null ? null : <span className={s['is-end']}>{last}</span>}
          </span>
        );
      })}
    </div>
  );
}

/** What happened at a place, above its numbers on hover. */
export function EventRows({ events }: { events: readonly ChartEvent[] }) {
  return (
    <>
      {events.map((event) => (
        <div key={event.label}>
          <span className={s['flag']} style={styleOf(colorStyle(event))} />
          <span>{event.label}</span>
        </div>
      ))}
    </>
  );
}

/** The same for screen readers, before the table: which row, and what it was. */
export function EventTexts({
  events,
  names,
}: {
  events: readonly (readonly ChartEvent[])[];
  names: readonly string[];
}) {
  return (
    <>
      {events.map((own, row) =>
        own.length === 0 ? null : (
          // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
          <div key={row} className={s['hidden']}>
            {`${names[row] ?? ''}: ${labelsOf(own)}`}
          </div>
        ),
      )}
    </>
  );
}
