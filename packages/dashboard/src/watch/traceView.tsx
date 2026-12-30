/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { WarningIcon } from '#icons';
import { useMemo, useRef, useState } from '#jsx';
import { useLocale, VisuallyHidden } from '#ui';
import { ariaBool, cx, Icon, useKept, useNow, type KeyEvent } from '#ui/internal';

import { traceRows, traceTicks, traceTimes, type TraceRow, type TraceSpan } from './traceRows';
import { enTrace } from './wordsLogs';

import './chartColors.module.css';
import s from './traceView.module.css';

const useWords = /* @__PURE__ */ wordsOf(enTrace);

export type TraceViewProps = {
  /** What the trace is of, for screen readers: `GET /orders`. */
  label: string;
  /** What was done, in any order. */
  spans: readonly TraceSpan[];
  /** The `id` of the span whose details the app shows. */
  selected?: string | undefined;
  /** Called for a press on a span, and for Enter. */
  onSelect?: ((id: string) => void) | undefined;
  /** A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};

const NONE: ReadonlySet<string> = new Set();
const COLORS = 8;

/** `120ms`, `1.35s` */
function timeWriter(locale: string): (ms: number) => string {
  const of = (unit: string): Intl.NumberFormat =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit,
      unitDisplay: 'narrow',
      maximumSignificantDigits: 3,
    });
  const [ms, second] = [of('millisecond'), of('second')];
  return (time) => (Math.abs(time) >= 1000 ? second.format(time / 1000) : ms.format(time));
}

/**
 * What a request was made of and how long each part took, below each other in time: to find the one
 * that the others waited for. A span with parts can be closed. For the keyboard it is a tree: the arrows
 * go through it, open and close, and Enter selects.
 */
export function TraceView({
  label,
  spans,
  selected,
  onSelect,
  locale: ownLocale,
  className,
}: TraceViewProps) {
  const words = useWords();
  const locale = useLocale(ownLocale);
  const treeRef = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState<ReadonlySet<string>>(NONE);
  const [focused, setFocused] = useState<string | undefined>(undefined);
  const times = useMemo(() => traceTimes(spans), [spans]);
  const rows = useMemo(() => traceRows(spans, times, closed), [spans, times, closed]);
  const services = useMemo(
    () => [...new Set(spans.flatMap(({ service }) => service ?? []))],
    [spans],
  );
  const write = useMemo(() => timeWriter(locale), [locale]);
  const colorOf = (service: string | undefined): string =>
    `var(--najimu-chart-${String((Math.max(0, services.indexOf(service ?? '')) % COLORS) + 1)})`;
  const has = (id: string | undefined): boolean => rows.some(({ span }) => span.id === id);
  const stop = has(focused) ? focused : has(selected) ? selected : rows[0]?.span.id;

  const toggle = (id: string, isClosed: boolean): void =>
    setClosed((now) => {
      const next = new Set(now);
      if (isClosed) next.add(id);
      else next.delete(id);
      return next;
    });
  const goTo = (row: TraceRow | undefined): void => {
    if (row === undefined) return;
    setFocused(row.span.id);
    treeRef.current
      ?.querySelector<HTMLElement>(`[data-span="${CSS.escape(row.span.id)}"]`)
      ?.focus();
  };
  const onKeyDown = (event: KeyEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Where the focus is: when a key is held down, what was drawn is behind
    const here =
      treeRef.current?.querySelector<HTMLElement>('[data-span]:focus')?.dataset['span'] ?? stop;
    const at = rows.findIndex(({ span }) => span.id === here);
    const row = rows[at];
    if (row === undefined) return;
    const isOpen = row.hasParts && !closed.has(row.span.id);
    if (event.key === 'ArrowDown') goTo(rows[at + 1]);
    else if (event.key === 'ArrowUp') goTo(rows[at - 1]);
    else if (event.key === 'Home') goTo(rows[0]);
    else if (event.key === 'End') goTo(rows.at(-1));
    else if (event.key === 'ArrowRight') {
      if (isOpen) goTo(rows[at + 1]);
      else if (row.hasParts) toggle(row.span.id, false);
    } else if (event.key === 'ArrowLeft') {
      if (isOpen) toggle(row.span.id, true);
      else goTo(rows.find(({ span }) => span.id === row.parent));
    } else if (event.key === 'Enter' || event.key === ' ') onSelect?.(row.span.id);
    else return;
    event.preventDefault();
  };
  // The arrows go from row to row: of thousands, only the two that changed are drawn
  const kept = useKept();
  const now = useNow(onSelect);
  return (
    <div className={cx(s['trace'], className)}>
      {services.length < 2 ? null : (
        <ul className={s['services']}>
          {services.map((service) => (
            <li key={service} className={s['service']}>
              <span className={s['key']} style={{ background: colorOf(service) }} />
              {service}
            </li>
          ))}
        </ul>
      )}
      <div className={s['head']} aria-hidden="true">
        <span>{words.traceSpan}</span>
        <span />
        <span className={s['times']}>
          {traceTicks(times.length).map((tick) => (
            <span
              key={tick}
              className={s['tick']}
              style={{ left: `${String(times.length === 0 ? 0 : (tick / times.length) * 100)}%` }}
            >
              {write(tick)}
            </span>
          ))}
        </span>
      </div>
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- one of its rows has the focus */}
      <div ref={treeRef} role="tree" aria-label={label} onKeyDown={onKeyDown}>
        {rows.map(({ span, depth, at, of, hasParts, left, width }) => {
          const failed = span.error !== undefined && span.error !== false;
          const why = typeof span.error === 'string' ? span.error : words.traceFailed;
          const took = write(span.duration);
          const isClosed = closed.has(span.id);
          const isSelected = span.id === selected;
          const isStop = span.id === stop;
          const color = colorOf(span.service);
          const began = words.traceFrom(write(span.start - times.start));
          const own = [span.name, span.service, color, failed, why, took, began];
          const place = [depth, at, of, hasParts, left, width, isClosed, isSelected, isStop];
          return kept(span.id, [...own, ...place], () => (
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the tree has the keys of all rows
            <div
              data-span={span.id}
              role="treeitem"
              aria-level={depth + 1}
              aria-posinset={at + 1}
              aria-setsize={of}
              aria-expanded={hasParts ? ariaBool(!isClosed) : undefined}
              aria-selected={ariaBool(isSelected)}
              tabIndex={isStop ? 0 : -1}
              className={cx(s['row'], isSelected && s['is-selected'])}
              onClick={(event: { target: unknown }) => {
                setFocused(span.id);
                const { target } = event;
                if (hasParts && target instanceof Element && target.closest('[data-toggle]'))
                  toggle(span.id, !isClosed);
                else now.current?.(span.id);
              }}
            >
              <span
                className={s['name']}
                // Deep ones stay readable: the steps get smaller where there are many
                style={{ paddingInlineStart: `${String(Math.min(depth, 12) * 14)}px` }}
              >
                <span
                  className={cx(s['toggle'], !hasParts && s['is-none'], isClosed && s['is-closed'])}
                  data-toggle={hasParts ? '' : undefined}
                />
                {failed ? (
                  <span className={s['failed']}>
                    <Icon name={WarningIcon} size="s" />
                  </span>
                ) : null}
                <span className={s['text']}>{span.name}</span>
                {span.service === undefined ? null : (
                  <VisuallyHidden>{`, ${span.service}, `}</VisuallyHidden>
                )}
              </span>
              <span className={s['took']}>
                {' '}
                {took}
                <VisuallyHidden>
                  {[began, ...(failed ? [why] : [])].map((part) => `, ${part}`).join('')}
                </VisuallyHidden>
              </span>
              <span className={s['track']}>
                <span
                  className={cx(s['bar'], failed && s['is-failed'])}
                  style={{
                    left: `${left.toFixed(3)}%`,
                    width: `${width.toFixed(3)}%`,
                    background: color,
                  }}
                />
              </span>
            </div>
          ));
        })}
      </div>
    </div>
  );
}
