/** The address of a page keeps the look, and what somebody typed into it cannot break the page. */
import { describe, expect, test } from 'bun:test';

import { hrefFromHome, libraryPage } from '../shared/links';
import { LOOK_IDS, LOOKS } from '../shared/looks';
import {
  changedLook,
  RANGES,
  readSettings,
  writeSettings,
  type Settings,
} from '../shared/settings';

const read = (search: string, languages?: string[]): Settings =>
  readSettings(search, 'latte', languages);

describe('readSettings', () => {
  test('should start in the look of the app, in English', () => {
    expect(read('')).toEqual({ look: 'latte', lang: 'en', changes: {} });
  });

  test('should take the first language of the browser that there are texts for', () => {
    expect(read('', ['fr-FR', 'zh-TW', 'ja']).lang).toBe('zh');
    expect(read('', ['fr-FR']).lang).toBe('en');
    expect(read('?lang=ja', ['zh-CN']).lang).toBe('ja');
  });

  test('should read back what it wrote', () => {
    const settings: Settings = {
      look: 'neon',
      theme: 'light',
      lang: 'ja',
      changes: { accent: '#0b7285', radius: 0, height: 44, size: 18, space: 0.75, icons: 'solid' },
    };
    expect(read(writeSettings(settings))).toEqual(settings);
  });

  test.each([
    '?look=none',
    '?look=toString',
    '?theme=blue',
    '?lang=fr',
    '?icons=huge',
    '?accent=red',
    '?accent=%23fff',
    '?accent=%23ffffff;}',
    '?radius=',
    '?radius=%20',
    '?radius=round',
    '?radius=Infinity',
    '?size=NaN',
  ])('should leave out what it does not know: %s', (search) => {
    expect(read(search)).toEqual({ look: 'latte', lang: 'en', changes: {} });
  });

  test.each(['radius', 'height', 'size', 'space'] as const)(
    'should keep a %s between the least and the most',
    (key) => {
      expect(read(`?${key}=-1000`).changes).toEqual({ [key]: RANGES[key].min });
      expect(read(`?${key}=1000`).changes).toEqual({ [key]: RANGES[key].max });
    },
  );
});

describe('changedLook', () => {
  test.each(LOOK_IDS)('should be the look itself without a change: %s', (look) => {
    const { theme, tokens, space, variables } = LOOKS[look];
    expect(changedLook({ look, changes: {} })).toEqual({ theme, tokens, space, variables });
  });

  test('should change only what was asked', () => {
    const { tokens, space } = changedLook({ look: 'latte', changes: { radius: 0, space: 1.5 } });
    expect(tokens).toEqual({ ...LOOKS.latte.tokens, radius: 0 });
    expect(space).toBe(1.5);
  });

  test('should drop the strength of two-tone icons with their style', () => {
    expect(changedLook({ look: 'sea', changes: {} }).tokens.iconTone).toBe(0.3);
    const { tokens } = changedLook({ look: 'sea', changes: { icons: 'line' } });
    expect(tokens.iconStyle).toBe('line');
    expect(tokens).not.toHaveProperty('iconTone');
  });
});

describe('hrefFromHome', () => {
  const home: Settings = { look: 'sea', lang: 'ja', changes: {} };

  test('should go to the look of the app, in the language of the visitor', () => {
    expect(hrefFromHome('radio', 'neon', home)).toBe('radio/?look=neon&lang=ja');
    expect(hrefFromHome('library', 'paper', home)).toBe('library/ja/paper-light.html');
  });

  test('should keep a theme that was chosen', () => {
    const dark: Settings = { ...home, theme: 'dark' };
    expect(hrefFromHome('radio', 'neon', dark)).toBe('radio/?look=neon&theme=dark&lang=ja');
    expect(hrefFromHome('library', 'paper', dark)).toBe(
      `library/${libraryPage('ja', 'paper', 'dark')}`,
    );
  });
});
