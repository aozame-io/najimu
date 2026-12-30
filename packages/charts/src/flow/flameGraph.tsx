/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useLocale } from '#core';
import { useRef, useState } from '#jsx';

import { cx, styleOf } from '../shared/cx';
import { singleOf, writerOf, type ChartColor, type ChartFormat } from '../shared/data';
import { busyOf, isShown, stateOf, type StateProps } from '../shared/state';
import { FlameDetail } from './flameDetail';
import { flameOf, frameAt, shadeOf, type FlameFrame, type FlamePlace } from './flameLayout';

// The chart colors, which are no class
import '../shared/colors.module.css';
import chart from '../shared/chart.module.css';
import s from './flameGraph.module.css';

export type FlameGraphProps = StateProps & {
  /** What was measured, in a few words: its name for screen readers. */
  label: string;
  /** The frame that all others are in. `null` while there is none. */
  root: FlameFrame | null;
  /** Frames with this in their names stand out, and the others step back. For a search field above the chart. */
  highlight?: string;
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** One of the eight chart colors by its number, or any CSS color. Left out, the main color of the app. */
  color?: ChartColor;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const ROOT = '0';

/** Where a key leads from a frame: up to who called it, down to the first it called, or beside it. */
function nextOf(places: readonly FlamePlace[], id: string, key: string): string | undefined {
  const parent = id.slice(0, id.lastIndexOf('.'));
  const beside = (step: number): string | undefined => {
    const row = places.filter(
      ({ id: other }) => other !== ROOT && other.slice(0, other.lastIndexOf('.')) === parent,
    );
    return row[row.findIndex(({ id: other }) => other === id) + step]?.id;
  };
  if (key === 'Home') return ROOT;
  if (key === 'ArrowUp') return id === ROOT ? undefined : parent;
  if (key === 'ArrowDown') return places.find((place) => place.id.startsWith(`${id}.`))?.id;
  if (id === ROOT) return undefined;
  if (key === 'ArrowLeft') return beside(-1);
  return key === 'ArrowRight' ? beside(1) : undefined;
}

/**
 * Where the time went: each function is as wide as what was spent in it, below the one that called it.
 * A press makes a frame as wide as the chart, and one above it goes back. For the keyboard it is a
 * tree: the arrows go to the caller, to what was called and to those beside, Enter zooms in and Escape
 * goes back.
 */
export function FlameGraph({
  label,
  root,
  highlight = '',
  format,
  color,
  className,
  empty,
  ...own
}: FlameGraphProps) {
  const locale = useLocale(own.locale);
  const [asked, setAsked] = useState(ROOT);
  const [focused, setFocused] = useState(ROOT);
  const plotRef = useRef<HTMLDivElement>(null);
  const state = stateOf(own, root === null);
  const about = {
    className: cx(chart['chart'], className),
    'aria-busy': busyOf(own),
    style: styleOf({ '--mark': singleOf(color) }),
  };
  if (root === null)
    return (
      <figure {...about}>
        {state === null && !isShown(empty) ? null : <div>{state ?? empty}</div>}
      </figure>
    );

  const write = writerOf(locale, format);
  const writeShare = writerOf(locale, { style: 'percent', maximumFractionDigits: 1 });
  // With other numbers, what was zoomed into may be gone
  const zoom = frameAt(root, asked) === undefined ? ROOT : asked;
  const places = flameOf(root, zoom);
  const stop = places.some(({ id }) => id === focused) ? focused : zoom;
  const searched = highlight.trim().toLowerCase();
  const isFound = (name: string): boolean =>
    searched !== '' && name.toLowerCase().includes(searched);
  const textsOf = ({ frame, own: alone }: FlamePlace): [string, string, string, string] => [
    frame.label,
    write(frame.value),
    root.value > 0 ? writeShare(frame.value / root.value) : '–',
    write(alone),
  ];
  const goTo = (id: string): void => {
    setFocused(id);
    plotRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus();
  };
  return (
    <figure {...about}>
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- one of its frames has the focus */}
      <div
        ref={plotRef}
        role="tree"
        aria-label={label}
        className={s['plot']}
        style={styleOf({
          '--rows': String(places.reduce((most, { depth }) => Math.max(most, depth + 1), 0)),
        })}
        onKeyDown={(event: { key: string; preventDefault: () => void }) => {
          // Where the focus is: when a key is held down, what was drawn is behind
          const here = plotRef.current?.querySelector<HTMLElement>(':focus')?.dataset['id'] ?? stop;
          if (event.key === 'Enter' || event.key === ' ') setAsked(here);
          else if (event.key === 'Escape' && zoom !== ROOT) setAsked(ROOT);
          else {
            const next = nextOf(places, here, event.key);
            if (next === undefined) return;
            goTo(next);
          }
          event.preventDefault();
        }}
      >
        {places.map((place) => {
          const { id, frame, depth, left, width, at, of } = place;
          const [name, value, share] = textsOf(place);
          return (
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the tree has the keys of all frames
            <div
              key={id}
              data-id={id}
              role="treeitem"
              aria-level={depth + 1}
              aria-posinset={at + 1}
              aria-setsize={of}
              aria-expanded={(frame.children ?? []).length > 0 ? 'true' : undefined}
              aria-selected={id === zoom ? 'true' : 'false'}
              aria-label={`${name}, ${value}, ${share}`}
              tabIndex={id === stop ? 0 : -1}
              className={cx(
                s['frame'],
                s[`is-${shadeOf(name)}`],
                zoom.startsWith(`${id}.`) && s['is-above'],
                searched !== '' && (isFound(name) ? s['is-found'] : s['is-other']),
              )}
              style={styleOf({
                left: `${Number(left.toFixed(3))}%`,
                top: `calc(var(--row) * ${depth})`,
                width: `${Number(width.toFixed(3))}%`,
              })}
              onClick={() => {
                setFocused(id);
                setAsked(id);
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
      <FlameDetail
        plotRef={plotRef}
        textOf={(id) => {
          const place =
            places.find((one) => one.id === id) ?? places.find((one) => one.id === zoom);
          return place === undefined ? null : textsOf(place);
        }}
      />
      {state}
    </figure>
  );
}
