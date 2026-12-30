/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';

import { cx, styleOf } from '../shared/cx';
import { singleOf, writerOf, type ChartColor, type ChartFormat } from '../shared/data';
import { sankeyOf, type SankeyFlowPlace } from './sankeyLayout';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { TAPPED } from '../shared/tapped';
import { useQuiet } from '../shared/useQuiet';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './sankey.module.css';

export type SankeyFlow = {
  /** The name of what it comes from: `Search`. */
  from: string;
  /** The name of what it goes to. The same name is always the same node. */
  to: string;
  /** How much. The flow is as thick as this. */
  value: number;
};

export type SankeyProps = StateProps & {
  /** What the chart shows, in a few words: the name of the list for screen readers. */
  label: string;
  /** What goes from where to where. A flow that leads back to where it came from throws an error. */
  flows: readonly SankeyFlow[];
  /** A color for a node and what goes out of it, by its name. The others have the main color of the app. */
  colors?: Readonly<Record<string, ChartColor>>;
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** The height in pixels. Left out, 300. */
  height?: number;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** The space for a name of one line, in pixels. */
const LINE = 20;

const short = (value: number): number => Number(value.toFixed(2));

/** A band from the one node to the other: level at both ends. */
function bandOf({ from, to, start, end, height }: SankeyFlowPlace): string {
  const [x, far, middle] = [from.left, to.left, (from.left + to.left) / 2].map(short);
  const [a, b, c, d] = [start, end, end + height, start + height].map(short);
  return `M${x} ${a}C${middle} ${a} ${middle} ${b} ${far} ${b}V${c}C${middle} ${c} ${middle} ${d} ${x} ${d}Z`;
}

/**
 * How much goes from where to where, over several steps: visitors from their first page to the last,
 * costs from the budget to the teams. A flow is as thick as its number.
 */
export function Sankey({
  label,
  flows: given,
  colors,
  format,
  height = 300,
  className,
  empty,
  ...own
}: SankeyProps) {
  const locale = useLocale(own.locale);
  const figureRef = useQuiet(chart['is-quiet']);
  const { nodes, flows, layers } = sankeyOf(given, (LINE / height) * 100);
  const isNone = flows.length === 0;
  const state = stateOf(own, isNone);
  const about = {
    className: cx(chart['chart'], className),
    'aria-busy': busyOf(own),
    style: styleOf({
      '--plot-height': `${height}px`,
      '--mark': singleOf(undefined),
      '--layers': String(Math.max(1, layers - 1)),
    }),
  };
  if (isNone && (state !== null || isShown(empty)))
    return (
      <figure ref={figureRef} {...about}>
        <div className={chart['none']}>{state ?? empty}</div>
      </figure>
    );

  const write = writerOf(locale, format);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 1 });
  const colorOfNode = (name: string): Record<string, string> => {
    const color = colors?.[name];
    return color === undefined ? {} : { '--mark': singleOf(color) };
  };
  return (
    <figure ref={figureRef} {...about} {...TAPPED}>
      <div className={s['plot']}>
        <ul className={s['flows']} aria-label={label}>
          {flows.map((place, at) => {
            const middle = (place.from.left + place.to.left) / 2;
            const top = (place.start + place.end) / 2;
            return (
              // oxlint-disable-next-line react/no-array-index-key -- the same two may be linked twice
              <li key={at} className={s['flow']} style={styleOf(colorOfNode(place.flow.from))}>
                <svg
                  className={s['shape']}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path className={s['band']} d={bandOf(place)} />
                </svg>
                <span
                  className={cx(
                    chart['tip'],
                    s['tip'],
                    middle < 34 && s['is-start'],
                    middle > 66 && s['is-end'],
                    top < 30 && s['is-high'],
                  )}
                  style={styleOf({
                    '--x': `${short(middle)}%`,
                    '--y': `${short(top + (top < 30 ? place.height : 0))}%`,
                  })}
                >
                  <span>
                    {place.flow.from} → {place.flow.to}
                  </span>{' '}
                  <span>
                    <b>{write(place.flow.value)}</b>
                    {` · ${writeShare(place.flow.value / place.from.value)}`}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {/* The names are in the list already, with what goes from one to the next */}
        <div className={s['nodes']} aria-hidden="true">
          {nodes.map(({ label: name, value, layer, left, top, height: high }) => (
            <div
              key={name}
              className={cx(
                s['node'],
                layer > 0 && layer === layers - 1 && s['is-last'],
                layer > 0 && layer === layers - 2 && s['is-before'],
              )}
              style={styleOf({
                left: `${short(left)}%`,
                top: `${short(top)}%`,
                height: `${short(high)}%`,
                ...colorOfNode(name),
              })}
            >
              <span className={s['name']}>
                {name} <b>{write(value)}</b>
              </span>
            </div>
          ))}
        </div>
      </div>
      {state}
    </figure>
  );
}
