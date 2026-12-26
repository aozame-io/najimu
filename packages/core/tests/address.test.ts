/** The addresses in a text from anybody: which become links, and as what. */
import { describe, expect, test } from 'bun:test';

import { textAddress, wholeAddress } from '../src/address';

describe('an address in a text', () => {
  test.each([
    ['  https://a.example ', 'https://a.example'],
    ['HTTPS://a.example/x.png', 'HTTPS://a.example/x.png'],
    ['/a:b', '/a:b'],
    ['#top', '#top'],
    ['?q=a:b', '?q=a:b'],
    ['tel:+81-3-0000-0000', 'tel:+81-3-0000-0000'],
    ['mailto:a@b.example', 'mailto:a@b.example'],
  ])('%p is read as the browser will', (written, read) => {
    expect(textAddress(written, 'link')).toBe(read);
  });

  test.each([
    /* oxlint-disable no-script-url -- what is kept out */
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    /* oxlint-enable no-script-url */
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    '\u0001javascript:alert(1)',
    'data:text/html,a',
    'file:///etc/hosts',
    'blob:https://a.example/1',
    'vbscript:a',
  ])('%p is none', (written) => {
    expect(textAddress(written, 'link')).toBeUndefined();
    expect(textAddress(written, 'web')).toBeUndefined();
    expect(wholeAddress(written, 'link')).toBeUndefined();
  });

  test('spaces and controls at the ends are dropped, also when there are very many', () => {
    const many = '\0 '.repeat(200_000);
    const start = performance.now();
    expect(textAddress(`${many}/a b${many}`, 'link')).toBe('/a b');
    expect(textAddress(`/a${many}b`, 'link')).toBe(`/a${many}b`);
    expect(textAddress(many, 'link')).toBe('');
    expect(performance.now() - start).toBeLessThan(1000);
  });

  test('a mail and a phone number are links, and nothing to fetch', () => {
    expect(textAddress('mailto:a@b.example', 'web')).toBeUndefined();
    expect(textAddress('tel:1', 'web')).toBeUndefined();
    expect(textAddress('mailto:a@b.example', 'mail')).toBe('mailto:a@b.example');
    expect(textAddress('tel:1', 'mail')).toBeUndefined();
  });

  test('from outside this site, only a whole address leads somewhere', () => {
    expect(wholeAddress('https://a.example', 'web')).toBe('https://a.example/');
    expect(wholeAddress('mailto:a@b.example', 'link')).toBe('mailto:a@b.example');
    ['/a', 'a.html', '#top', '//a.example', '', 'https://', null, undefined].forEach((part) => {
      expect(wholeAddress(part, 'link'), String(part)).toBeUndefined();
    });
  });
});
