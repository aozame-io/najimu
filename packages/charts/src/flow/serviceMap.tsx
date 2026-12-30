/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { safeHref } from '#core/internal';
import { useId, useState, type ReactElement } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import { mostOf } from '../shared/data';
import { toneColor, type ChartTone } from '../shared/levels';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { useFlowWords } from './flowWords';
import { layersOf, orderedLayers } from './layers';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './serviceMap.module.css';

export type ServiceNode = {
  /** What the links name it by. */
  key: string;
  /** Its name: `Payments`. */
  label: string;
  /** A few words below the name: `120 requests a minute`. With a `tone`, say here what it means: the color does not say it alone. */
  note?: string;
  /** Good, on the way to bad, or bad: the color of its edge. */
  tone?: ChartTone;
  /** The address of its page. The node is then a link. */
  href?: string;
};

export type ServiceLink = {
  /** The key of the one that calls. */
  from: string;
  /** The key of the one that is called. */
  to: string;
  /** A few words on the line, such as the share that failed. */
  note?: string;
  tone?: ChartTone;
};

export type ServiceMapProps = StateProps & {
  /** What the map shows, in a few words: its name for screen readers. */
  label: string;
  /** The services, one for each box. */
  nodes: readonly ServiceNode[];
  /** Which calls which. Those between keys that are not in `nodes` are left out. */
  links: readonly ServiceLink[];
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

/** In pixels: a node, the space to the next layer and to the next below, and the space around all. */
const NODE = { width: 152, height: 52 };
const SPACE = { x: 88, y: 24 };
const EDGE = 4;
/** How far a line that leads back goes below the nodes it passes, and each further one below that. */
const DIP = 24;
const DEEPER = 10;
const CORNER = 12;

type Spot = { x: number; y: number };

const lineOf = (from: Spot, to: Spot): string => {
  const [y, end] = [from.y + NODE.height / 2, to.y + NODE.height / 2];
  const start = from.x + NODE.width;
  const middle = Math.max(SPACE.x / 2, (to.x - start) / 2);
  return `M${start} ${y}C${start + middle} ${y} ${to.x - middle} ${end} ${to.x} ${end}`;
};

/** From below the one, under all between, to below the other. */
const backOf = (from: Spot, to: Spot, low: number): string => {
  const [x, end] = [from.x + NODE.width / 2 - CORNER, to.x + NODE.width / 2 + CORNER];
  return `M${x} ${from.y + NODE.height}V${low - CORNER}Q${x} ${low} ${x - CORNER} ${low}H${end + CORNER}Q${end} ${low} ${end} ${low - CORNER}V${to.y + NODE.height}`;
};

/**
 * Which service calls which, from left to right: to see what a slow one holds up. The lines of the
 * node at the pointer or the focus stand out. A map wider than its place is scrolled.
 */
export function ServiceMap({
  label,
  nodes,
  links: given,
  className,
  empty,
  ...own
}: ServiceMapProps) {
  const words = useFlowWords();
  const arrow = useId();
  const [near, setNear] = useState<string | null>(null);
  const isNone = nodes.length === 0;
  const state = stateOf(own, isNone);
  const about = { className: cx(chart['chart'], className), 'aria-busy': busyOf(own) };
  if (isNone)
    return (
      <figure {...about}>
        {state === null && !isShown(empty) ? null : <div>{state ?? empty}</div>}
      </figure>
    );

  const index = new Map(nodes.map(({ key }, at) => [key, at]));
  const links = given.flatMap((link) => {
    const [from, to] = [index.get(link.from), index.get(link.to)];
    return from === undefined || to === undefined ? [] : [{ link, from, to }];
  });
  const { layers, backs } = layersOf(nodes.length, links);
  const rows = orderedLayers(layers, links);
  const most = rows.reduce((longest, row) => Math.max(longest, row.length), 0);
  const step = NODE.height + SPACE.y;
  const spots = nodes.map((): Spot => ({ x: 0, y: 0 }));
  rows.forEach((row, layer) =>
    row.forEach((node, at) => {
      spots[node] = {
        x: EDGE + layer * (NODE.width + SPACE.x),
        y: EDGE + (at + (most - row.length) / 2) * step,
      };
    }),
  );
  const width = rows.length * (NODE.width + SPACE.x) - SPACE.x + 2 * EDGE;
  const height =
    most * step - SPACE.y + 2 * EDGE + (backs.size > 0 ? DIP + backs.size * DEEPER : 0);
  const lowOf = (from: number, to: number, at: number): number => {
    const between = spots.filter(({ x }) => x >= (spots[to]?.x ?? 0) && x <= (spots[from]?.x ?? 0));
    return mostOf(between.map(({ y }) => y)) + NODE.height + DIP + [...backs].indexOf(at) * DEEPER;
  };
  const isNear = ({ from, to }: ServiceLink): boolean => near === from || near === to;
  const card = ({ key, label: name, note, href }: ServiceNode): ReactElement => {
    const calls = links.flatMap(({ link, to }) =>
      link.from === key
        ? [[nodes[to]?.label, link.note].filter((part) => part !== undefined).join(' ')]
        : [],
    );
    const inside = (
      <>
        <span className={s['name']}>{name}</span>
        {note === undefined ? null : (
          <>
            {' '}
            <span className={s['note']}>{note}</span>
          </>
        )}
        {calls.length === 0 ? null : (
          <span className={chart['hidden']}>{` ${words.chartCalls(calls.join(', '))}`}</span>
        )}
      </>
    );
    return href === undefined ? (
      <span className={s['card']}>{inside}</span>
    ) : (
      <a className={s['card']} {...safeHref(href)}>
        {inside}
      </a>
    );
  };
  return (
    <figure {...about}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a wide map can be moved with the keyboard too */}
      <div className={s['scroll']} role="region" aria-label={label} tabIndex={0}>
        <div className={s['map']} style={styleOf({ width: `${width}px`, height: `${height}px` })}>
          <ul className={s['nodes']}>
            {nodes.map((node, at) => (
              <li
                key={node.key}
                className={s['node']}
                style={styleOf({
                  left: `${spots[at]?.x ?? 0}px`,
                  top: `${spots[at]?.y ?? 0}px`,
                  width: `${NODE.width}px`,
                  height: `${NODE.height}px`,
                  ...(node.tone === undefined ? {} : { '--mark': toneColor(node.tone) }),
                })}
                onPointerEnter={() => setNear(node.key)}
                onPointerLeave={() => setNear(null)}
                onFocusCapture={() => setNear(node.key)}
                onBlurCapture={() => setNear(null)}
              >
                {card(node)}
              </li>
            ))}
          </ul>
          <svg className={s['lines']} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            <defs>
              <marker
                id={arrow}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="8"
                markerHeight="8"
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path d="M0 0.5L7.5 4L0 7.5Z" fill="context-stroke" />
              </marker>
            </defs>
            {links.map(({ link, from, to }, at) => {
              const [start, end] = [spots[from], spots[to]];
              if (start === undefined || end === undefined || from === to) return null;
              return (
                <path
                  // oxlint-disable-next-line react/no-array-index-key -- the same two may be linked twice
                  key={at}
                  className={cx(
                    s['line'],
                    near !== null && (isNear(link) ? s['is-near'] : s['is-far']),
                  )}
                  style={styleOf({
                    '--arrow': `url("#${arrow}")`,
                    ...(link.tone === undefined ? {} : { '--mark': toneColor(link.tone) }),
                  })}
                  d={backs.has(at) ? backOf(start, end, lowOf(from, to, at)) : lineOf(start, end)}
                />
              );
            })}
          </svg>
          {links.map(({ link, from, to }, at) => {
            const [start, end] = [spots[from], spots[to]];
            if (link.note === undefined || start === undefined || end === undefined) return null;
            const isBack = backs.has(at);
            return (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- as above
                key={at}
                className={cx(s['said'], near !== null && !isNear(link) && s['is-far'])}
                aria-hidden="true"
                style={styleOf({
                  left: `${(start.x + end.x + NODE.width) / 2}px`,
                  top: `${isBack ? lowOf(from, to, at) : (start.y + end.y + NODE.height) / 2}px`,
                })}
              >
                {link.note}
              </span>
            );
          })}
        </div>
      </div>
      {state}
    </figure>
  );
}
