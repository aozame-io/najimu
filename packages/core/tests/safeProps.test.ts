/* oxlint-disable no-script-url -- the addresses that are left out */
/** What the app hands on to an element: nothing in it may run a script of its own. */
import { describe, expect, test } from 'bun:test';

import { safeHref, safeProps } from '../src/safeProps';

/** The browser reads all of these as `javascript:`. */
const SCRIPTS = [
  'javascript:alert(1)',
  'JavaScript:alert(1)',
  '  javascript:alert(1)',
  '\u0001javascript:alert(1)',
  'java\nscript:alert(1)',
  '\tjava\tscript\r\n:alert(1)',
];
const ADDRESSES = [
  '/',
  '',
  '#top',
  '?q=javascript:',
  './javascript:1',
  'https://example.com/javascript:alert(1)',
  'mailto:a@example.com',
  'blob:https://example.com/1',
  'data:text/plain,x',
];

describe('safeHref', () => {
  test.each(SCRIPTS)('%j is no address', (address) => {
    expect(safeHref(address)).toEqual({});
  });
  test.each(ADDRESSES)('%j stays as it is', (address) => {
    expect(safeHref(address)).toEqual({ href: address });
  });
});

describe('safeProps', () => {
  test('gives the same object back where nothing is wrong', () => {
    const props = { href: '/', className: 'x', onClick: () => undefined, children: 'on' };
    expect(safeProps(props)).toBe(props);
  });
  test.each(['dangerouslySetInnerHTML', 'innerHTML', 'outerHTML', 'srcDoc', 'srcdoc', 'INNERHTML'])(
    'leaves out %s',
    (name) => {
      expect(safeProps({ [name]: '<img src=x onerror=alert(1)>', id: 'a' })).toEqual({
        id: 'a',
      } as never);
    },
  );
  test('leaves out a handler that is a string, and keeps one that is a function', () => {
    const onClick = (): void => undefined;
    const given: Record<string, unknown> = { onclick: 'alert(1)', onFocus: 'alert(1)', onClick };
    expect(safeProps(given)).toEqual({ onClick });
  });
  test.each(['href', 'xlinkHref', 'xlink:href', 'action', 'formAction', 'formaction'])(
    'leaves out %s with a script',
    (name) => {
      SCRIPTS.forEach((address) => expect(safeProps({ [name]: address })).toEqual({} as never));
      expect(safeProps({ [name]: '/save' })).toEqual({ [name]: '/save' });
      // React takes a function as the action of a form
      const action = (): void => undefined;
      expect(safeProps({ [name]: action })).toEqual({ [name]: action });
    },
  );
  test('looks at what is no string as the text it becomes in the page', () => {
    const [script = ''] = SCRIPTS;
    const given: Record<string, unknown> = {
      href: [script],
      formAction: [[script]],
      action: { toString: () => script },
      onclick: ['alert(1)'],
      onFocus: { a: 1 },
    };
    expect(safeProps(given)).toEqual({});
    expect(safeHref([script] as unknown as string)).toEqual({});
    const kept = { href: ['/save'], action: undefined, onClick: undefined, onBlur: false };
    expect(safeProps(kept)).toBe(kept);
  });
  test('a text that only looks like one stays', () => {
    const props = { title: 'javascript:alert(1)', 'data-online': 'yes', value: 'innerHTML' };
    expect(safeProps(props)).toBe(props);
  });
  test('does not change what the app has', () => {
    const props = { innerHTML: 'x', id: 'a' };
    safeProps(props);
    expect(props).toEqual({ innerHTML: 'x', id: 'a' });
  });
});
