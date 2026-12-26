/** What a page that watches a shop shows: its logs, one request in parts, and its alerts. */
import type { LogLevel, LogLine, QueryKey, TraceSpan } from '@najimu/dashboard/preact';

const FIRST = ['info', 'GET /products 200', 'web'] as const;

const KINDS: readonly (readonly [LogLevel, string, string])[] = [
  FIRST,
  ['info', 'Order 1042 was sent to the warehouse', 'orders'],
  ['debug', 'Cache hit for products:list', 'web'],
  ['warn', 'The bank took 1,820 ms to answer', 'payments'],
  ['info', 'GET /orders/1042 200', 'web'],
  ['error', 'Payment failed: the bank did not answer in 3,000 ms', 'payments'],
];

const two = (value: number): string => String(value).padStart(2, '0');

/** One line every 7 seconds, from half past nine on. */
export const linesOf = (count: number, first = 0): LogLine[] =>
  Array.from({ length: count }, (_, index) => {
    const at = first + index;
    const [level, text, service] = KINDS[(at * 5 + Math.floor(at / 4)) % KINDS.length] ?? FIRST;
    const seconds = 34_200 + at * 7;
    const time = [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((part) =>
      two(Math.floor(part)),
    );
    return {
      id: String(at),
      at: `2026-12-22T${time.join(':')}.${String((at * 137) % 1000).padStart(3, '0')}`,
      level,
      text,
      fields: {
        service,
        host: `tyo-${two((at % 12) + 1)}`,
        version: '4.2.0',
        sampled: at % 3 === 0,
      },
    };
  });

export const SPANS: TraceSpan[] = [
  { id: '1', name: 'POST /checkout', service: 'web', start: 0, duration: 1460 },
  { id: '2', parent: '1', name: 'checkSession', service: 'web', start: 8, duration: 34 },
  { id: '3', parent: '2', name: 'GET session', service: 'cache', start: 14, duration: 6 },
  { id: '4', parent: '1', name: 'createOrder', service: 'orders', start: 48, duration: 212 },
  { id: '5', parent: '4', name: 'SELECT stock', service: 'database', start: 60, duration: 58 },
  { id: '6', parent: '4', name: 'INSERT orders', service: 'database', start: 126, duration: 118 },
  { id: '7', parent: '1', name: 'charge', service: 'payments', start: 268, duration: 1130 },
  {
    id: '8',
    parent: '7',
    name: 'POST bank.example/charge',
    service: 'payments',
    start: 280,
    duration: 500,
    error: 'no answer in 500 ms',
  },
  {
    id: '9',
    parent: '7',
    name: 'POST bank.example/charge',
    service: 'payments',
    start: 830,
    duration: 552,
  },
  { id: '10', parent: '1', name: 'sendReceipt', service: 'mail', start: 1404, duration: 40 },
];

export const QUERY_KEYS: QueryKey[] = [
  {
    key: 'service',
    label: 'Name of the service',
    values: ['web', 'orders', 'payments', 'mail', 'database'],
  },
  { key: 'level', label: 'How serious it is', values: ['debug', 'info', 'warn', 'error'] },
  { key: 'host', label: 'The machine it ran on', values: ['tyo-01', 'tyo-02', 'osa-01'] },
  { key: 'duration', label: 'In milliseconds: duration:>500' },
];
