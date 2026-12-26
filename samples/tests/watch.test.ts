/** The numbers of the web shop belong together, whatever time is chosen. */
import { describe, expect, test } from 'bun:test';

import { findLines, wordsOf } from '../react/watch/find';
import {
  eventsOf,
  hostsAt,
  isTrouble,
  linesOf,
  msOf,
  responsesOf,
  rowsOf,
  slicesOf,
  statesOf,
} from '../react/watch/numbers';
import { frameOf, requestsOf, spansOf } from '../react/watch/requests';

const HOUR = { from: '2026-12-22T09:00:00', to: '2026-12-22T10:00:00' };
const MONTH = { from: '2026-11-22T10:00:00', to: '2026-12-22T10:00:00' };
const WORDS = { release: (version: string) => version, trouble: 'trouble' };

describe('the numbers of a span', () => {
  test('should go from its start to its end, and be the same each time', () => {
    const rows = rowsOf(HOUR);
    expect([rows[0]?.at, rows.at(-1)?.at]).toEqual([HOUR.from, HOUR.to]);
    expect(rowsOf(HOUR)).toEqual(rows);
    expect(rows.every(({ web, median, slowest }) => web > 0 && median < slowest)).toBe(true);
  });

  test('should fail while the bank does not answer', () => {
    const rows = rowsOf(HOUR);
    const [bad, well] = [true, false].map((is) =>
      rows.filter(({ at }) => isTrouble(msOf(at)) === is),
    );
    expect(bad?.length).toBeGreaterThan(0);
    expect(bad?.every(({ failed }) => failed > 0.05)).toBe(true);
    expect(well?.every(({ failed }) => failed < 0.02)).toBe(true);
    const slices = slicesOf(HOUR);
    expect(slices).toHaveLength(12);
    expect(slices[0]?.from).toBe(HOUR.from);
    expect(slices.at(-1)?.to).toBe(HOUR.to);
    expect(slices.some(({ hasTrouble }) => hasTrouble)).toBe(true);
  });

  test('should say what happened, unless it was too much to draw', () => {
    const events = eventsOf(HOUR, WORDS);
    expect(events.map(({ label }) => label)).toContain('trouble');
    expect(events.every(({ at, to = at }) => to >= HOUR.from && at <= HOUR.to)).toBe(true);
    expect(eventsOf(MONTH, WORDS)).toEqual([]);
  });

  test('should have the states of the payments without a gap', () => {
    const payments = statesOf(HOUR).find(({ label }) => label === 'payments');
    const spans = payments?.spans ?? [];
    expect(spans[0]?.from).toBe(HOUR.from);
    expect(spans.some(({ state }) => state === 'trouble')).toBe(true);
    const starts = spans.map(({ from }) => from);
    expect(starts).toEqual(starts.toSorted());
  });

  test('should have some slow answers among fast ones, and machines within their limits', () => {
    const answers = responsesOf(HOUR);
    expect(answers.filter((ms) => ms > 200).length).toBeLessThan(answers.length / 5);
    const values = hostsAt(msOf(HOUR.to), ['a', 'b', 'c']).flatMap(({ items }) => items);
    expect(values.filter(({ value }) => value === null)).toHaveLength(1);
    expect(values.every(({ value }) => value === null || (value > 0 && value < 1))).toBe(true);
  });
});

describe('the logs', () => {
  test('should be the newest first, and inside the span', () => {
    [HOUR, MONTH].forEach((span) => {
      const lines = linesOf(span);
      expect(lines).toHaveLength(240);
      const times = lines.map(({ at }) => at);
      expect(times).toEqual(times.toSorted().toReversed());
      expect(times.every((at) => at >= span.from)).toBe(true);
      expect(new Set(lines.map(({ id }) => id)).size).toBe(240);
    });
  });

  test('should be found by all that was asked for', () => {
    const lines = linesOf(HOUR);
    const errors = findLines(lines, 'level:error');
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.every(({ level }) => level === 'error')).toBe(true);
    expect(
      findLines(lines, 'service:payments -level:error "went THROUGH"').map(({ text }) => text),
    ).toEqual(lines.map(({ text }) => text).filter((text) => text.includes('went through')));
    expect(findLines(lines, 'level:error service:search')).toEqual([]);
    expect(findLines(lines, '')).toEqual(lines);
    expect(wordsOf('service:web -not "two words" one')).toBe('two words one');
  });
});

describe('a request', () => {
  test('should have parts that fit into each other', () => {
    const requests = requestsOf(HOUR);
    expect(requests).toHaveLength(10);
    requests.forEach((request) => {
      const spans = spansOf(request, 'no answer');
      const ends = new Map(spans.map(({ id, start, duration }) => [id, start + duration]));
      spans.forEach(({ parent, start, duration }) => {
        const end = ends.get(parent ?? 'all') ?? 0;
        // Each is rounded by itself
        expect(start + duration).toBeLessThanOrEqual(end + 1);
      });
      expect(spans.filter(({ error }) => error === 'no answer')).toHaveLength(
        request.failed ? 1 : 0,
      );
      expect(frameOf(spans)).toMatchObject({ label: request.name, value: request.duration });
    });
  });

  test('should be none in a span that is too short', () => {
    expect(requestsOf({ from: HOUR.to, to: HOUR.to }).length).toBeLessThan(2);
  });
});
