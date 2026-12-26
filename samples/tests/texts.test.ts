/** Every text is there in each language, and none was left in English. */
import { describe, expect, test } from 'bun:test';

import { LIBRARY_TEXTS } from '../hono/library/texts';
import { BAR_TEXTS } from '../preact/bar.texts';
import { HOME_TEXTS } from '../preact/home/texts';
import { RADIO_TEXTS } from '../preact/radio/texts';
import { TRIP_TEXTS } from '../preact/trip/texts';
import { CAFE_TEXTS } from '../react/cafe/menu';
import { MONITOR_TEXTS } from '../react/monitor/texts';
import { QUESTIONS, QUIZ_TEXTS } from '../react/quiz/questions';
import { WATCH_TEXTS } from '../react/watch/texts';
import { langOf, localeOf } from '../shared/language';

/** The same in every language on purpose. */
const NAMES = new Set(['plant-07']);

/** `stops.fri.0.title` → the text. A text that is worked out is called with numbers in words. */
function textsIn(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function')
    return [[path, String(Reflect.apply(value, undefined, ['1', '2']))]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, inner]) => textsIn(inner, `${path}.${key}`));
}

describe.each([
  ['the bar', BAR_TEXTS],
  ['the list', HOME_TEXTS],
  ['the café', CAFE_TEXTS],
  ['the plant', MONITOR_TEXTS],
  ['the shop', WATCH_TEXTS],
  ['the trip', TRIP_TEXTS],
  ['the radio', RADIO_TEXTS],
  ['the quiz', QUIZ_TEXTS],
  ['the questions', QUESTIONS],
  ['the library', LIBRARY_TEXTS],
] as const)('the texts of %s', (_, texts) => {
  const english = new Map(textsIn(texts.en));

  test.each(['ja', 'zh'] as const)('should be complete in %s', (lang) => {
    const translated = textsIn(texts[lang]);
    expect(translated.map(([path]) => path).toSorted()).toEqual([...english.keys()].toSorted());
    expect(translated.filter(([, text]) => text.trim() === '')).toEqual([]);
    const left = translated.filter(
      ([path, text]) =>
        !path.endsWith('.id') &&
        /[a-z]{2}/iu.test(text) &&
        english.get(path) === text &&
        !NAMES.has(text),
    );
    expect(left).toEqual([]);
  });
});

test('a language should be found by its first two letters', () => {
  expect([langOf('ja-JP'), langOf('ZH-hant'), langOf('de'), langOf(''), langOf(null)]).toEqual([
    'ja',
    'zh',
    undefined,
    undefined,
    undefined,
  ]);
  expect(localeOf('zh')).toBe('zh-CN');
});
