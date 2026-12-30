/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import { safeHref } from '#core/internal';
import type { ReactElement } from '#jsx';

import { cx, heightOf, styleOf, type ChartHeight } from '../shared/cx';
import {
  colorOf,
  partOf,
  singleOf,
  writerOf,
  type ChartColor,
  type ChartFormat,
} from '../shared/data';
import { busyOf, stateOf, type StateProps } from '../shared/state';
import { TAPPED } from '../shared/tapped';
import { useQuiet } from '../shared/useQuiet';
import { squarify } from './squarify';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './treemap.module.css';

export type TreemapItem = {
  /** Its name. */
  label: string;
  /** The address of its page. The field is then a link. */
  href?: string;
  /** How large its field is, compared with the others. What is not above zero has none. */
  value: number;
  /** Which of the groups it belongs to, by name. Those of a group are beside each other, in one color. */
  group?: string;
  /** A color of its own: one of the eight chart colors by its number, or any CSS color. */
  color?: ChartColor;
};

export type TreemapProps = StateProps & {
  /** What the chart shows, in a few words: the name of the list for screen readers. */
  label: string;
  /** In any order: the largest are drawn first. */
  items: readonly TreemapItem[];
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /**
   * The height in pixels. Left out, 260.
   * `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.
   */
  height?: ChartHeight;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** The fields are nearest to squares in a place so much wider than high. In others they are a little longer. */
const RATIO = 2;

/**
 * The parts of a whole as fields, each as large as its number: the disk by folder, the cost by service.
 * For dozens of parts of very different size, where a donut has too many and a ranking is too long. To
 * compare two that are nearly the same, `BarList` is better.
 */
export function Treemap({
  label,
  items,
  format,
  height = 260,
  className,
  empty,
  ...own
}: TreemapProps) {
  const locale = useLocale(own.locale);
  const boxRef = useQuiet(chart['is-quiet']);
  const known = items.filter(({ value }) => partOf(value) > 0);
  const isNone = known.length === 0;
  const state = stateOf(own, isNone);
  const about = {
    className: cx(chart['chart'], height === 'fill' && chart['is-filling'], className),
    'aria-label': label,
    'aria-busy': busyOf(own),
    style: styleOf({ '--plot-height': heightOf(height) }),
  };
  if (isNone)
    return (
      <figure ref={boxRef} {...about}>
        <div className={chart['none']}>{state ?? empty}</div>
      </figure>
    );

  const write = writerOf(locale, format);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 1 });
  const all = known.reduce((sum, { value }) => sum + value, 0);
  const groups = groupsOf(known);
  const hasGroups = known.some(({ group }) => group !== undefined);
  const outer = squarify(
    groups.map(({ value }) => value),
    RATIO,
  );
  const fields = groups.flatMap(({ name, items: inside }, at) => {
    const box = outer[at] ?? { left: 0, top: 0, width: 100, height: 100 };
    const inner = squarify(
      inside.map(({ value }) => value),
      (box.width * RATIO) / box.height,
    );
    return inside.map((item, index) => {
      const one = inner[index] ?? box;
      return {
        item,
        group: name,
        color:
          item.color !== undefined || !hasGroups ? singleOf(item.color) : colorOf(undefined, at),
        left: box.left + (one.left * box.width) / 100,
        top: box.top + (one.top * box.height) / 100,
        width: (one.width * box.width) / 100,
        height: (one.height * box.height) / 100,
      };
    });
  });
  const wordsOf = (item: TreemapItem, group: string): ReactElement => (
    <>
      <span className={s['name']}>{item.label}</span>{' '}
      <span className={s['value']}>{write(item.value)}</span>
      {hasGroups ? <span className={chart['hidden']}>{` ${group}`}</span> : null}
    </>
  );
  return (
    <figure ref={boxRef} {...about} {...TAPPED}>
      {hasGroups ? (
        <ul className={chart['legend']} aria-hidden="true">
          {groups.map(({ name }, at) => (
            <li key={name} className={chart['entry']}>
              <span
                className={chart['key']}
                style={styleOf({ '--mark': colorOf(undefined, at) })}
              />
              {name}
            </li>
          ))}
        </ul>
      ) : null}
      <ul className={s['fields']} aria-label={label}>
        {fields.map(({ item, group, color, left, top, width, height: high }, at) => (
          <li
            // oxlint-disable-next-line react/no-array-index-key -- two parts may have the same name
            key={at}
            className={cx(s['field'], top > 50 && s['is-low'])}
            style={styleOf({
              left: `${short(left)}%`,
              top: `${short(top)}%`,
              width: `${short(width)}%`,
              height: `${short(high)}%`,
              '--mark': color,
            })}
          >
            {item.href === undefined ? (
              <span className={s['inside']}>{wordsOf(item, group)}</span>
            ) : (
              <a className={s['inside']} {...safeHref(item.href)}>
                {wordsOf(item, group)}
              </a>
            )}
            <span
              className={cx(chart['tip-line'], s['tip-line'], left > 50 && chart['is-end'])}
              style={styleOf({
                '--before': `${short((-left / width) * 100)}%`,
                '--all': `${short(10_000 / width)}%`,
                '--from': `${short(left > 50 ? 100 - left - width : left)}%`,
              })}
              aria-hidden="true"
            >
              <span className={chart['tip']}>
                <b>{item.label}</b>
                <span>
                  {[hasGroups ? group : '', write(item.value), writeShare(item.value / all)]
                    .filter((text) => text !== '')
                    .join(' · ')}
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      {state}
    </figure>
  );
}

const short = (value: number): number => Number(value.toFixed(2));

type Group = { name: string; value: number; items: TreemapItem[] };

/** The groups from the largest to the smallest, and what is in them too. Without groups, all is one. */
function groupsOf(items: readonly TreemapItem[]): Group[] {
  const groups = new Map<string, Group>();
  items.forEach((item) => {
    const name = item.group ?? '';
    const group = groups.get(name) ?? { name, value: 0, items: [] };
    group.value += item.value;
    group.items.push(item);
    groups.set(name, group);
  });
  return [...groups.values()]
    .toSorted((a, b) => b.value - a.value)
    .map(({ name, value, items: inside }) => ({
      name,
      value,
      items: inside.toSorted((a, b) => b.value - a.value),
    }));
}
