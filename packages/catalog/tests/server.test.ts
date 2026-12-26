/** Every story, drawn on a server: with React and with hono/jsx, and what React says when it starts on the HTML. */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { Drawn } from '../../../tests/serverStories';

type All = Record<string, Drawn>;

let dir: string;
let react: All;
let hono: All;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'najimu-server-'));
  const drawAll = async (framework: string): Promise<All> => {
    const out = join(dir, `${framework}.json`);
    const script = join(import.meta.dir, '../../../tests/serverStories.ts');
    await Bun.$`${process.execPath} --conditions=${framework} ${script} ${framework} ${out}`.quiet();
    return (await Bun.file(out).json()) as All;
  };
  [react, hono] = await Promise.all([drawAll('react'), drawAll('hono')]);
}, 120_000);
afterAll(() => rm(dir, { recursive: true, force: true }));

/** Stories that are no part of an app: they make elements of the page, or ask Soroe for its state. */
const NOT_FOR_SERVERS = /^(?:WithoutFramework|emails\/Emails) |^Frame Inside$/u;

test('every story is drawn without a page', () => {
  expect(Object.keys(react).length).toBeGreaterThan(700);
  const failed = [react, hono].map((all) =>
    Object.entries(all).flatMap(([id, { error }]) =>
      error === undefined || NOT_FOR_SERVERS.test(id) ? [] : [`${id}: ${error}`],
    ),
  );
  expect(failed).toEqual([[], []]);
});

/** Attributes that count as soon as they are there, whatever they say. */
const FLAGS = new Set(
  'allowfullscreen async autofocus autoplay checked controls default defer disabled formnovalidate hidden inert loop multiple muted novalidate open playsinline readonly required reversed selected'.split(
    ' ',
  ),
);
/** What `useId` gives in each framework, and the address of a file made on the spot. */
const OWN = /:r\w+:|_R_\w+_|(?<=#)rs\w+(?=-)|^rs\w+(?=-)|blob:[\w-]+/gu;

/** The elements of a page with their attributes, and its text, in a form that is the same for each framework. */
function partsOf(html: string): { tags: string[]; text: string; flags: string[] } {
  const tags: string[] = [];
  const flags: string[] = [];
  let text = '';
  let isInStyle = false;
  new HTMLRewriter()
    .on('*', {
      element: (el) => {
        const { tagName } = el;
        const attributes = [...el.attributes].flatMap(([name, value]) => {
          if (FLAGS.has(name) && value !== '' && value !== 'true')
            flags.push(`${tagName} ${name}="${value}"`);
          // The value of a list and of a longer text are elsewhere in the HTML of React: docs/install.md
          // says so of the first, and the second is in `text`
          if ((tagName === 'select' || tagName === 'textarea') && /^(?:default)?value$/u.test(name))
            return [];
          if (tagName === 'option' && name === 'selected') return [];
          if (name === 'style')
            return value === ''
              ? []
              : [`style=${value.replaceAll(/(?<![\w.])0px/gu, '0').replaceAll(OWN, 'id')}`];
          if (FLAGS.has(name)) return [name];
          return [`${name}=${value.replaceAll(OWN, 'id').replaceAll(/&#(?:x27|39);/gu, "'")}`];
        });
        tags.push([tagName, ...attributes.toSorted()].join(' '));
      },
    })
    .on('style', {
      element: (el) => {
        isInStyle = true;
        el.onEndTag(() => {
          isInStyle = false;
        });
      },
    })
    .onDocument({
      text: (chunk) => {
        if (!isInStyle) text += chunk.text;
      },
    })
    .transform(html);
  return { tags, text: text.replaceAll(/&#(?:x27|39);/gu, "'").trim(), flags };
}

test('no attribute that counts by being there says "false"', () => {
  const wrong = [react, hono].map((all) =>
    Object.entries(all).flatMap(([id, { html = '' }]) =>
      partsOf(html).flags.map((flag) => `${id}: ${flag}`),
    ),
  );
  expect(wrong).toEqual([[], []]);
});

test('hono/jsx writes the same page as React', () => {
  const different = Object.entries(react).flatMap(([id, { html }]) => {
    if (html === undefined) return [];
    const [a, b] = [partsOf(html), partsOf(hono[id]?.html ?? '')];
    const at = a.tags.findIndex((tag, i) => tag !== b.tags[i]);
    if (at !== -1) return [`${id}: ${a.tags[at] ?? ''} <> ${b.tags[at] ?? ''}`];
    if (a.tags.length !== b.tags.length) return [`${id}: hono has more elements`];
    return a.text === b.text ? [] : [`${id}: another text`];
  });
  expect(different).toEqual([]);
});

/** Calendars mark the day it is, and here the server is a day behind. An app gives them `today` (docs/components/dates.md). */
const WITHOUT_TODAY = ['Team Default', 'UiProvider Default', 'UiProvider Nested'];

test('React starts on the HTML of a server in another time zone, and finds nothing else than it drew', () => {
  const said = Object.entries(react).flatMap(([id, { started = [] }]) =>
    started.map((words) => ({ id, words })),
  );
  const [expected, others] = [true, false].map((isExpected) =>
    said.filter(({ id }) => WITHOUT_TODAY.includes(id) === isExpected),
  );
  expect(others?.map(({ id, words }) => `${id}: ${words}`)).toEqual([]);
  // They keep this test honest: it does hear a difference
  expect(new Set(expected?.map(({ id }) => id))).toEqual(new Set(WITHOUT_TODAY));
});
