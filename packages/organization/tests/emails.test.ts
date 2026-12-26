/** Email addresses out of what people type and paste. */
import { describe, expect, test } from 'bun:test';

import {
  assert as check,
  constantFrom,
  property,
  stringMatching,
  tuple,
  uniqueArray,
} from 'fast-check';

import { hasSeveral, isEmail, readEmails, withoutTwice } from '../src/emails';

describe('what is an address', () => {
  test.each([
    'ada@example.com',
    'ada.lovelace+team@mail.example.co.jp',
    "o'neil@example.com",
    'ADA@EXAMPLE.COM',
    'a@1.example',
  ])('%s', (text) => expect(isEmail(text)).toBe(true));
  test.each([
    '',
    'ada',
    'ada@',
    '@example.com',
    'ada@example', // sent through the internet, it needs a dot
    'ada@example..com',
    'ada@-example.com',
    'ada@@example.com',
    'ada lovelace@example.com',
    `${'a'.repeat(250)}@example.com`,
  ])('not %s', (text) => expect(isEmail(text)).toBe(false));
});

describe('reading a text', () => {
  test.each([
    ['a@x.io, b@x.io;c@x.io d@x.io\n e@x.io\tf@x.io', 'a@x.io b@x.io c@x.io d@x.io e@x.io f@x.io'],
    ['a@x.io、b@x.io，c@x.io；d@x.io', 'a@x.io b@x.io c@x.io d@x.io'],
    ['Ada Lovelace <ada@x.io>, Ben <ben@x.io>', 'ada@x.io ben@x.io'],
    ['Ada <ada@x.io> Ben <ben@x.io>', 'ada@x.io ben@x.io'],
    ['"Lovelace, Ada" <ada@x.io>; ben@x.io', 'ada@x.io ben@x.io'],
    ['mailto:ada@x.io', 'ada@x.io'],
    ['ａｄａ＠ｘ．ｉｏ', 'ada@x.io'],
    ['a@x.io, A@X.io, a@x.io', 'a@x.io'],
    [' ,;\n ', ''],
  ])('%j', (text, emails) => expect(readEmails(text).join(' ')).toBe(emails));

  test('what is no address is there too, so that it can be named', () => {
    expect(readEmails('a@x.io, nobody, b@x')).toEqual(['a@x.io', 'nobody', 'b@x']);
  });
  test('any addresses come out as they went in, whatever is between them', () => {
    const between = constantFrom(', ', ';', '\n', ' ', '\t', '、', '\r\n');
    const word = stringMatching(/^[a-z][a-z\d]{0,8}$/u);
    const emails = uniqueArray(
      tuple(word, word).map(([name, host]) => `${name}@${host}.example`),
      { maxLength: 20 },
    );
    void check(
      property(emails, between, (all, by) => {
        expect(readEmails(all.join(by))).toEqual(all);
        expect(all.every(isEmail)).toBe(true);
      }),
    );
  });
  test('a long text without an address does not hold the page up', () => {
    const start = performance.now();
    const found = ['a', '<', '"', 'a@', ' '].flatMap((part) =>
      readEmails(part.repeat(200_000)).filter(isEmail),
    );
    expect(found).toEqual([]);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

test('a text with several, and one alone', () => {
  expect(hasSeveral('a@x.io, b@x.io')).toBe(true);
  expect(hasSeveral('a@x.io\nb@x.io')).toBe(true);
  expect(hasSeveral(' a@x.io ')).toBe(false);
});

test('the first way an address was written stays', () => {
  expect(withoutTwice(['Ada@x.io', 'ada@x.io', 'b@x.io'])).toEqual(['Ada@x.io', 'b@x.io']);
});
