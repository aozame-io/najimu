/** Single requests to the shop, and what each was made of. */
import type { FlameFrame } from '@najimu/charts/react';
import type { FixedRange, TraceSpan } from '@najimu/dashboard/react';

import { isTrouble, msOf, wallOf } from './numbers';

export type Asked = { id: string; name: string; at: string; duration: number; failed: boolean };

const NAMES = ['POST /checkout', 'GET /products', 'POST /checkout', 'GET /orders'] as const;

/** The last ten requests of a span that were looked at in detail. */
export function requestsOf(span: FixedRange): Asked[] {
  const every = 97_000;
  const last = Math.floor(msOf(span.to) / every);
  return Array.from({ length: 10 }, (_, i) => {
    const n = last - i;
    const name = NAMES[n % NAMES.length] ?? NAMES[0];
    const failed = name === 'POST /checkout' && isTrouble(n * every);
    const usual = name === 'POST /checkout' ? 760 : 180;
    return {
      id: String(n),
      name,
      at: wallOf(n * every),
      duration: usual + ((n * 37) % 90) + (failed ? 1400 : 0),
      failed,
    };
  }).filter(({ at }) => at >= span.from);
}

type Part = readonly [
  id: string,
  parent: string,
  name: string,
  service: string,
  from: number,
  to: number,
];
/** From where to where of the whole, in shares of it. */
const PARTS: readonly Part[] = [
  ['session', 'all', 'checkSession', 'web', 0.01, 0.06],
  ['cache', 'session', 'GET session', 'cache', 0.02, 0.04],
  ['order', 'all', 'readOrder', 'orders', 0.07, 0.3],
  ['stock', 'order', 'SELECT stock', 'database', 0.09, 0.16],
  ['lines', 'order', 'SELECT lines', 'database', 0.17, 0.28],
  ['prices', 'all', 'findPrices', 'search', 0.31, 0.93],
  ['taxes', 'prices', 'addTaxes', 'search', 0.7, 0.9],
  ['page', 'all', 'toHtml', 'web', 0.94, 0.99],
];

/** In a checkout the time goes to the bank, and not to the search. */
const IN_CHECKOUT: Readonly<Record<string, string>> = {
  prices: 'charge',
  taxes: 'POST bank.example',
};

export function spansOf({ name, duration, failed }: Asked, noAnswer: string): TraceSpan[] {
  const parts = PARTS.map(([id, parent, usual, usualService, from, to]): TraceSpan => {
    const paid = name === 'POST /checkout' ? IN_CHECKOUT[id] : undefined;
    return {
      id,
      parent,
      name: paid ?? usual,
      service: paid === undefined ? usualService : 'payments',
      start: Math.round(duration * from),
      duration: Math.round(duration * (to - from)),
      error: failed && id === 'taxes' ? noAnswer : false,
    };
  });
  return [{ id: 'all', name, service: 'web', start: 0, duration }, ...parts];
}

/** The same as one frame in the other. */
export function frameOf(spans: readonly TraceSpan[], id = 'all'): FlameFrame {
  const span = spans.find((one) => one.id === id);
  return {
    label: span?.name ?? '',
    value: span?.duration ?? 0,
    children: spans.filter(({ parent }) => parent === id).map((one) => frameOf(spans, one.id)),
  };
}
