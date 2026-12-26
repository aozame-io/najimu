/** What the stories of flows, calls and prices show: made up, and the same each time. */
import type {
  Candle,
  FlameFrame,
  SankeyFlow,
  ServiceLink,
  ServiceNode,
} from '@najimu/charts/preact';

export const VISITS: SankeyFlow[] = [
  { from: 'Search engine', to: 'Home page', value: 3200 },
  { from: 'Search engine', to: 'Product page', value: 4100 },
  { from: 'Newsletter', to: 'Product page', value: 1500 },
  { from: 'Direct', to: 'Home page', value: 2600 },
  { from: 'Home page', to: 'Product page', value: 2900 },
  { from: 'Home page', to: 'Went away', value: 2900 },
  { from: 'Product page', to: 'Cart', value: 2700 },
  { from: 'Product page', to: 'Went away', value: 5800 },
  { from: 'Cart', to: 'Order', value: 1900 },
  { from: 'Cart', to: 'Went away', value: 800 },
];

/** A request to a server, in milliseconds. */
export const REQUEST: FlameFrame = {
  label: 'GET /orders',
  value: 412,
  children: [
    {
      label: 'authenticate',
      value: 38,
      children: [
        { label: 'readCookie', value: 4 },
        { label: 'verifyToken', value: 31, children: [{ label: 'importKey', value: 12 }] },
      ],
    },
    {
      label: 'listOrders',
      value: 296,
      children: [
        {
          label: 'query',
          value: 214,
          children: [
            { label: 'connect', value: 46 },
            { label: 'execute', value: 121 },
            { label: 'decodeRows', value: 41, children: [{ label: 'parseDate', value: 27 }] },
          ],
        },
        {
          label: 'withPrices',
          value: 74,
          children: [
            { label: 'query', value: 52, children: [{ label: 'execute', value: 44 }] },
            { label: 'addTax', value: 9 },
          ],
        },
      ],
    },
    {
      label: 'render',
      value: 70,
      children: [
        { label: 'formatPrice', value: 24 },
        { label: 'toHtml', value: 39 },
      ],
    },
  ],
};

export const SERVICE_NODES: ServiceNode[] = [
  { key: 'web', label: 'Website', note: '840 a minute', tone: 'success' },
  { key: 'app', label: 'Mobile app', note: '310 a minute', tone: 'success' },
  { key: 'api', label: 'API', note: '1,150 a minute', tone: 'warning' },
  { key: 'pay', label: 'Payments', note: '6% failed', tone: 'danger' },
  { key: 'search', label: 'Search', note: '420 a minute', tone: 'success' },
  { key: 'orders', label: 'Orders', note: '96 a minute', tone: 'success' },
  { key: 'db', label: 'Database', note: '2,300 a minute', tone: 'success' },
  { key: 'bank', label: 'Bank', note: '1.8 s', tone: 'danger' },
];

export const SERVICE_LINKS: ServiceLink[] = [
  { from: 'web', to: 'api' },
  { from: 'app', to: 'api' },
  { from: 'api', to: 'pay', note: '6%', tone: 'danger' },
  { from: 'api', to: 'search' },
  { from: 'api', to: 'orders' },
  { from: 'pay', to: 'bank', note: '1.8 s', tone: 'danger' },
  { from: 'search', to: 'db' },
  { from: 'orders', to: 'db' },
  { from: 'bank', to: 'api' },
];

const wave = (at: number, seed: number): number =>
  Math.sin(at * 1.7 + seed) + Math.sin(at * 0.37 + seed * 2);

export const PRICES: Candle[] = Array.from({ length: 30 }, (_, day) => {
  const price = (at: number): number => 1480 + at * 4 + 34 * wave(at, 1);
  const [open, close] = [Math.round(price(day)), Math.round(price(day + 1))];
  return {
    label: `11/${day + 1}`,
    open,
    close,
    high: Math.max(open, close) + Math.round(9 * (2 + wave(day, 4))),
    low: Math.min(open, close) - Math.round(9 * (2 + wave(day, 7))),
  };
});
