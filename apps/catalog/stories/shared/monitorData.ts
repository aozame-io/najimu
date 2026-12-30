/** What is watched in the stories: response times, states and hosts, the same each time. */
import type { ChartLevel, HostMapGroup, StateRow, TimelineState } from '@najimu/charts/preact';

const noise = (at: number, seed: number): number => {
  const raw = Math.sin(at * 12.9898 + seed * 78.233) * 43_758.5453;
  return raw - Math.floor(raw);
};

/** From where on a part of a machine in use is much, and too much. */
export const LEVELS: ChartLevel[] = [
  { from: 0, label: 'Fine', tone: 'success' },
  { from: 0.7, label: 'High', tone: 'warning' },
  { from: 0.9, label: 'Too high', tone: 'danger' },
];

/** Two thousand response times in milliseconds: most are fast, some wait for something. */
export const TIMES = Array.from({ length: 2000 }, (_, at) => {
  const isWaiting = at % 9 === 0;
  return (
    (isWaiting ? 210 : 60) +
    110 * noise(at, 1) * noise(at, 2) +
    (isWaiting ? 90 : 25) * noise(at, 3)
  );
});

export const STATES: TimelineState[] = [
  { key: 'up', label: 'Up', tone: 'success' },
  { key: 'slow', label: 'Slow', tone: 'warning' },
  { key: 'down', label: 'Down', tone: 'danger' },
];

export const SERVICES: StateRow[] = [
  {
    label: 'Payments',
    spans: [
      { from: '2026-12-22T00:00', state: 'up' },
      { from: '2026-12-22T09:10', state: 'slow' },
      { from: '2026-12-22T10:25', state: 'down' },
      { from: '2026-12-22T11:40', state: 'up' },
    ],
  },
  {
    label: 'Search',
    spans: [
      { from: '2026-12-22T00:00', state: 'up' },
      { from: '2026-12-22T17:05', state: 'slow' },
      { from: '2026-12-22T19:30', state: 'up' },
    ],
  },
  { label: 'Sign-in', spans: [{ from: '2026-12-22T00:00', state: 'up' }] },
  {
    label: 'Mail',
    spans: [
      { from: '2026-12-22T00:00', to: '2026-12-22T13:00', state: 'up' },
      { from: '2026-12-22T15:00', state: 'up' },
    ],
  },
];

const group = (label: string, name: string, count: number, seed: number): HostMapGroup => ({
  label,
  items: Array.from({ length: count }, (_, at) => ({
    label: `${name}-${String(at + 1).padStart(2, '0')}`,
    value: at === 7 ? null : 0.25 + 0.72 * noise(at, seed) ** 2,
  })),
});

export const REGIONS = [
  group('Tokyo', 'tyo', 48, 4),
  group('Osaka', 'osa', 30, 5),
  group('Singapore', 'sin', 22, 6),
];
