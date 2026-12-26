/** The numbers of the time series stories: a web service on one morning, the same each time. */
const START = Date.UTC(2026, 11, 22, 9);

/** A time as the charts take it. */
const timeAt = (seconds: number): string =>
  new Date(START + seconds * 1000).toISOString().slice(0, 19);

/** Neither random nor even: between 0 and 1. */
const noise = (at: number, seed: number): number => {
  const raw = Math.sin(at * 12.9898 + seed * 78.233) * 43_758.5453;
  return raw - Math.floor(raw);
};

/** How much slower everything is, from the 100th to the 130th minute. */
const troubleAt = (minute: number): number =>
  minute < 100 || minute > 130 ? 0 : Math.sin(((minute - 100) / 30) * Math.PI);

/** Three hours, a row for each minute. Two minutes were not measured. */
export const MINUTES = Array.from({ length: 180 }, (_, minute) => {
  const isLost = minute === 60 || minute === 61;
  const load = 1 + 0.25 * Math.sin(minute / 28) + troubleAt(minute) * 0.4;
  const ms = (base: number, seed: number): number =>
    Math.round(base * (load + troubleAt(minute) * 1.6 + noise(minute, seed) * 0.25));
  return {
    at: timeAt(minute * 60),
    p50: isLost ? null : ms(42, 1),
    p95: isLost ? null : ms(118, 2),
    p99: isLost ? null : ms(196, 3),
    ok: Math.round(820 * load + noise(minute, 4) * 90),
    slow: Math.round(60 * load + noise(minute, 5) * 30),
    failed: Math.round(4 + troubleAt(minute) * 130 + noise(minute, 6) * 6),
  };
});

/** So many hosts, with a row for every ten seconds of a day. */
export const HOSTS = Array.from(
  { length: 12 },
  (_, at) => `web-${String(at + 1).padStart(2, '0')}`,
);
export const manyRows = (): Record<string, number | string>[] =>
  Array.from({ length: 8640 }, (_, row) => {
    const cpu = HOSTS.map((host, at): [string, number] => [
      host,
      0.2 + 0.03 * at + 0.12 * Math.sin(row / 900 + at) + noise(row, at) * 0.08,
    ]);
    return { at: timeAt(row * 10), ...Object.fromEntries(cpu) };
  });
