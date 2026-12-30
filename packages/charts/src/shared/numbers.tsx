/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { tableWordOf, type ChartSeries } from './data';
import { labelsOf, type ChartEvent } from './events';

import s from './chart.module.css';

type NumbersProps = {
  label: string;
  xLabel: string | undefined;
  names: readonly string[];
  /** What happened at each row, after its name. */
  events?: readonly (readonly ChartEvent[])[];
  series: readonly Pick<ChartSeries, 'key' | 'label'>[];
  /** A text is written as it is. */
  values: readonly (readonly (number | string | null)[])[];
  /** A few words after a value, by row and column. */
  notes?: readonly (readonly string[])[];
  /** Writes a number of the column `at`. */
  write: (value: number, at: number) => string;
};

function Happened({ events }: { events: readonly ChartEvent[] | undefined }) {
  return events === undefined || events.length === 0 ? null : (
    <span className={s['note']}>{` ${labelsOf(events)}`}</span>
  );
}

/** The numbers of the chart, for those who do not see the plot or want to read exact values. */
function DataTable({ label, xLabel, names, events, series, values, notes, write }: NumbersProps) {
  return (
    <table className={s['table']}>
      <caption className={s['hidden']}>{label}</caption>
      <thead>
        <tr>
          {xLabel === undefined ? (
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the corner above the names, when what they are is not said
            <td />
          ) : (
            <th scope="col">{xLabel}</th>
          )}
          {series.map(({ key, label: name }) => (
            <th key={key} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {names.map((name, row) => (
          // oxlint-disable-next-line react/no-array-index-key -- two rows may have the same name
          <tr key={row}>
            <th scope="row">
              {name}
              <Happened events={events?.[row]} />
            </th>
            {series.map(({ key }, at) => {
              const value = values[row]?.[at] ?? null;
              const note = notes?.[row]?.[at] ?? '';
              return (
                <td key={key}>
                  {typeof value === 'number' ? write(value, at) : (value ?? '')}
                  {note === '' ? null : <span className={s['note']}>{` ${note}`}</span>}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * The table of a chart: behind a link that opens it, or, with `isOpenable` off, for screen readers
 * only.
 */
export function Numbers({
  isOpenable,
  tableLabel,
  locale,
  ...props
}: NumbersProps & { isOpenable: boolean; tableLabel: string | undefined; locale: string }) {
  if (!isOpenable)
    return (
      <div className={s['hidden']}>
        <DataTable {...props} />
      </div>
    );
  return (
    <details>
      <summary className={s['summary']}>{tableLabel ?? tableWordOf(locale)}</summary>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a wide table can be moved with the keyboard too */}
      <div className={s['scroll']} role="region" aria-label={props.label} tabIndex={0}>
        <DataTable {...props} />
      </div>
    </details>
  );
}
