/** The notice for a language without words, which only a developer sees. */
import { afterEach, expect, spyOn, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';

setupDom();
const { jsx, render } = await import('../../../tests/support/preact');
const { UiProvider } = await import('../src/provider');
const { wordsOf } = await import('../src/useWords');

const useWords = wordsOf({ close: 'Close' }, { more: 'More' });
function Close() {
  return jsx('p', { children: useWords().close });
}
const warn = spyOn(console, 'warn').mockImplementation(() => undefined);
const mode = process.env.NODE_ENV ?? 'test';
afterEach(() => {
  process.env.NODE_ENV = mode;
  warn.mockClear();
  render(null, document.body);
});

const draw = (props: { locale?: string; words?: Record<string, object> }): string => {
  render(jsx(UiProvider, { ...props, children: jsx(Close, {}) }), document.body);
  return document.body.textContent;
};
const inDevelopment = (): void => {
  process.env.NODE_ENV = 'development';
};

test('a language without words is told once, with what to do', () => {
  inDevelopment();
  expect(draw({ locale: 'ja-JP' })).toBe('Close');
  draw({ locale: 'ja' });
  expect(warn).toHaveBeenCalledTimes(1);
  const said = String(warn.mock.calls[0]?.[0]);
  expect(said).toContain('locale="ja-JP"');
  expect(said).toContain('`close`');
  expect(said).toContain('words={{ ja }}');
});

test('words of other packages only are told too: those of this one are missing', () => {
  inDevelopment();
  draw({ locale: 'zh-CN', words: { 'zh-Hans': { reply: '回复' } } });
  expect(warn).toHaveBeenCalledTimes(1);
});

test('words that are given, even a few, English, and no language at all say nothing', () => {
  inDevelopment();
  expect(draw({ locale: 'fr-FR', words: { fr: { close: 'Fermer' } } })).toBe('Fermer');
  draw({ locale: 'de-DE', words: { de: { more: 'Mehr' } } });
  draw({ locale: 'en-GB' });
  draw({});
  expect(warn).not.toHaveBeenCalled();
});

test('users never see it', () => {
  process.env.NODE_ENV = 'production';
  expect(draw({ locale: 'ko-KR' })).toBe('Close');
  process.env.NODE_ENV = 'test';
  draw({ locale: 'ko-KR' });
  expect(warn).not.toHaveBeenCalled();
});
