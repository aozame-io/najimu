/** The numbers of a web shop that does not exist. Each is worked out from its time, so it is the same whenever it is asked for. */
import type { HostMapGroup, StateRow, TimeEvent } from '@najimu/charts/react';
import type { FixedRange, LogLevel, LogLine } from '@najimu/dashboard/react';

/** As they are called in the code of the shop: the same in every language. */
export const SERVICES = ['web', 'search', 'orders', 'payments'] as const;
type Service = (typeof SERVICES)[number];

const MINUTE = 60_000;
/** A new version goes out every so often. */
const RELEASE = 95 * MINUTE;
/** The bank of the shop stops answering for a while, again and again. */
const TROUBLE = { every: 45 * MINUTE, for: 9 * MINUTE };

/** The time on the wall as a number, to count with. */
export const msOf = (wall: string): number =>
  Date.parse(`${wall.includes('T') ? wall : `${wall}T00:00`}Z`);
export const wallOf = (ms: number): string => new Date(ms).toISOString().slice(0, 19);

const wave = (at: number, seed: number): number =>
  Math.sin(at / (7 * MINUTE) + seed * 1.9) * 0.6 + Math.sin(at / (2.3 * MINUTE) + seed) * 0.4;
/** Between 0 and 1, and without a pattern that is seen. */
const chance = (at: number, seed: number): number => {
  const n = Math.sin((at % 86_400_000) * 0.0137 + seed * 78.233) * 43_758.5453;
  return n - Math.floor(n);
};

export const isTrouble = (at: number): boolean => at % TROUBLE.every < TROUBLE.for;

const BASE: Readonly<Record<Service, number>> = { web: 420, search: 180, orders: 64, payments: 38 };

/** Requests a minute. */
const rateOf = (service: Service, at: number): number => {
  const seed = SERVICES.indexOf(service);
  return Math.round(BASE[service] * (1 + 0.16 * wave(at, seed) + 0.05 * chance(at, seed)));
};

/** The share of payments that fail, and how long a page takes in milliseconds. */
const failedAt = (at: number): number => (isTrouble(at) ? 0.11 : 0.004) * (1 + 0.5 * chance(at, 9));
const medianAt = (at: number): number =>
  Math.round(120 + 14 * wave(at, 3) + (isTrouble(at) ? 60 : 0));
const slowestAt = (at: number): number =>
  Math.round(340 + 60 * wave(at, 5) + 40 * chance(at, 6) + (isTrouble(at) ? 620 : 0));

/** `count` times from the start to the end, both of them. */
const timesOf = ({ from, to }: FixedRange, count: number): number[] => {
  const [start, end] = [msOf(from), msOf(to)];
  return Array.from({ length: count + 1 }, (_, i) =>
    Math.round(start + ((end - start) * i) / count),
  );
};

export type Row = Record<Service, number> & {
  at: string;
  median: number;
  slowest: number;
  failed: number;
};

export const rowsOf = (span: FixedRange): Row[] =>
  timesOf(span, 120).map((at) => ({
    at: wallOf(at),
    web: rateOf('web', at),
    search: rateOf('search', at),
    orders: rateOf('orders', at),
    payments: rateOf('payments', at),
    median: medianAt(at),
    slowest: slowestAt(at),
    failed: failedAt(at),
  }));

/** The times in a span that come back every so often, from the first to the last. */
const comesBack = ({ from, to }: FixedRange, every: number, lasts = 0): number[] => {
  const first = Math.floor(msOf(from) / every);
  const last = Math.floor(msOf(to) / every);
  return Array.from(
    { length: Math.min(200, last - first + 1) },
    (_, i) => (first + i) * every,
  ).filter((at) => at + lasts >= msOf(from) && at <= msOf(to));
};

/** With many of them, lines would hide the numbers: a week shows none. */
const MOST_EVENTS = 12;

export function eventsOf(
  span: FixedRange,
  words: { release: (version: string) => string; trouble: string },
): TimeEvent[] {
  const troubles = comesBack(span, TROUBLE.every, TROUBLE.for).map((at) => ({
    at: wallOf(at),
    to: wallOf(at + TROUBLE.for),
    label: words.trouble,
    color: 'var(--najimu-danger)',
  }));
  const releases = comesBack(span, RELEASE).map((at) => ({
    at: wallOf(at),
    label: words.release(`4.${String(Math.floor(at / RELEASE) % 40)}`),
  }));
  const all = [...troubles, ...releases];
  return all.length > MOST_EVENTS ? [] : all;
}

export type Slice = FixedRange & { failed: number; hasTrouble: boolean };

/** Twelve parts of the span, each with how many payments failed in it. */
export function slicesOf(span: FixedRange): Slice[] {
  const times = timesOf(span, 12);
  return times.slice(1).map((to, i) => {
    const from = times[i] ?? to;
    const minutes = (to - from) / MINUTE;
    const parts = timesOf({ from: wallOf(from), to: wallOf(to) }, 12).slice(1);
    const share = parts.reduce((sum, at) => sum + failedAt(at), 0) / parts.length;
    return {
      from: wallOf(from),
      to: wallOf(to),
      failed: Math.round(share * minutes * BASE.payments),
      hasTrouble: parts.some(isTrouble),
    };
  });
}

/** Response times of single requests, most of them fast and a few slow. */
export const responsesOf = (span: FixedRange): number[] =>
  timesOf(span, 600).map((at, i) => {
    const luck = chance(at + i, 11);
    return Math.round(60 + 90 * luck + (luck > 0.9 ? 420 * chance(at, 12) : 0));
  });

/** Of 1: how much of the processors is in use. `null` for a machine that says nothing. */
export const hostsAt = (at: number, places: readonly string[]): HostMapGroup[] =>
  places.map((label, place) => ({
    label,
    items: Array.from({ length: 14 }, (_, i) => {
      const load = 0.45 + 0.28 * wave(at + i * 5 * MINUTE, place * 5 + i);
      const isHot = isTrouble(at) && place === 0 && i < 3;
      return {
        label: `${['tyo', 'osa', 'sin'][place] ?? 'srv'}-${String(i + 1).padStart(2, '0')}`,
        value: place === 2 && i === 9 ? null : Math.min(0.99, isHot ? load + 0.45 : load),
      };
    }),
  }));

export const loadAt = (at: number): number => 0.52 + 0.14 * wave(at, 2) + (isTrouble(at) ? 0.2 : 0);

/** When each service was well. Only the payments are not always. */
export const statesOf = (span: FixedRange): StateRow[] =>
  SERVICES.map((service) => ({
    label: service,
    spans:
      service === 'payments'
        ? [
            { from: span.from, state: 'well' },
            ...comesBack(span, TROUBLE.every, TROUBLE.for).flatMap((at) => [
              { from: wallOf(Math.max(at, msOf(span.from))), state: 'trouble' },
              { from: wallOf(at + TROUBLE.for), state: 'well' },
            ]),
          ].filter(({ from }) => from <= span.to)
        : [{ from: span.from, state: 'well' }],
  }));

type Kind = readonly [LogLevel, Service, (n: number) => string];
const WELL: readonly [Kind, ...Kind[]] = [
  ['info', 'web', (n) => `GET /products/${String(n % 90)} 200 in ${String(40 + (n % 70))} ms`],
  ['info', 'orders', (n) => `Order ${String(1000 + (n % 9000))} was sent to the warehouse`],
  ['debug', 'search', (n) => `Cache hit for query ${String(n % 400)}`],
  ['info', 'web', (n) => `POST /cart 201 in ${String(60 + (n % 50))} ms`],
  ['info', 'payments', (n) => `Payment of order ${String(1000 + (n % 9000))} went through`],
  ['warn', 'search', (n) => `Query took ${String(700 + (n % 500))} ms`],
];
const TROUBLED: readonly [Kind, ...Kind[]] = [
  [
    'error',
    'payments',
    (n) =>
      `Payment of order ${String(1000 + (n % 9000))} failed: no answer from the bank in 3000 ms`,
  ],
  ['warn', 'payments', () => 'Trying the bank again'],
  ...WELL,
];

/** The newest 240 lines of a span, the newest first. */
export function linesOf(span: FixedRange): LogLine[] {
  const step = Math.max(1000, Math.floor((msOf(span.to) - msOf(span.from)) / 240 / 1000) * 1000);
  const last = Math.floor(msOf(span.to) / step);
  const count = Math.min(240, last - Math.ceil(msOf(span.from) / step) + 1);
  return Array.from({ length: Math.max(0, count) }, (_, i) => {
    const n = last - i;
    const at = n * step;
    const kinds = isTrouble(at) ? TROUBLED : WELL;
    const [level, service, text] = kinds[Math.floor(chance(at, 21) * kinds.length)] ?? kinds[0];
    return {
      id: String(at),
      at: `${wallOf(at)}.${String(Math.floor(chance(at, 4) * 1000)).padStart(3, '0')}`,
      level,
      text: text(n),
      fields: { service, host: `tyo-${String((n % 14) + 1).padStart(2, '0')}`, region: 'tokyo' },
    };
  });
}
