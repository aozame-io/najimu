/** What the `tokens` of `UiProvider` become: the variables of the design system. */
import { expect, test } from 'bun:test';
import { join } from 'node:path';

import { tokenStyle } from '../../../core/src/tokens';

const purpose = await Bun.file(
  join(import.meta.dir, '../../../theme/src/tokens/purpose.css'),
).text();

test('one number sets the sizes around it too', () => {
  expect(tokenStyle({ radius: 8, controlHeight: 36, fontSize: 16 })).toEqual({
    '--najimu-radius-s': '8px',
    '--najimu-radius-input': '8px',
    '--najimu-radius-m': '12px',
    '--najimu-control-s': '28px',
    '--najimu-control-m': '36px',
    '--najimu-control-l': '40px',
    '--najimu-control-xl': '44px',
    '--najimu-text-s': '14px',
    '--najimu-text-m': '16px',
    '--najimu-text-l': '18px',
  });
});

test('small ones stay large enough to hit and to read', () => {
  const style = tokenStyle({ controlHeight: 24, fontSize: 13 });
  expect(style['--najimu-control-s']).toBe('24px');
  expect(style['--najimu-text-s']).toBe('12px');
});

test('what belongs to a color comes with it, unless the app gives it', () => {
  const style = tokenStyle({ accent: '#0f7b4d', onAccent: '#fff', iconStroke: 2 });
  expect(Object.keys(style).toSorted()).toEqual([
    '--najimu-accent',
    '--najimu-accent-mark',
    '--najimu-accent-soft',
    '--najimu-accent-text',
    '--najimu-icon-stroke',
    '--najimu-on-accent',
    '--najimu-on-accent-mark',
    '--najimu-switch-knob',
  ]);
  expect(style['--najimu-on-accent']).toBe('#fff');
  expect(style['--najimu-icon-stroke']).toBe('2');
  expect(tokenStyle({})).toEqual({});
  expect(tokenStyle({ iconTone: 0.2, iconCorners: 'sharp' })).toEqual({
    '--najimu-icon-tone': '0.2',
    '--najimu-icon-cap': 'square',
    '--najimu-icon-join': 'miter',
  });
  // One word for the style of all icons; a strength of its own for two-tone stays
  expect(tokenStyle({ iconStyle: 'solid' })).toEqual({
    '--najimu-icon-solid': '1',
    '--najimu-icon-tone': '0',
  });
  expect(tokenStyle({ iconStyle: 'duotone' })).toEqual({
    '--najimu-icon-solid': '0',
    '--najimu-icon-tone': '0.2',
  });
  expect(tokenStyle({ iconStyle: 'duotone', iconTone: 0.4 })['--najimu-icon-tone']).toBe('0.4');
  // `line` says so, to undo the style of a provider around it
  expect(tokenStyle({ iconStyle: 'line' })).toEqual({
    '--najimu-icon-solid': '0',
    '--najimu-icon-tone': '0',
  });
});

test('one space sets all of them, in the steps they have without it', () => {
  const style = tokenStyle({ space: 10 });
  expect(style).toMatchObject({
    '--najimu-space-2xs': '2.5px',
    '--najimu-space-m': '10px',
    '--najimu-space-3xl': '40px',
  });
  // 8 is what there is without `tokens`
  Object.entries(tokenStyle({ space: 8 })).forEach(([name, value]) => {
    expect(purpose).toContain(`${name}: ${value};`);
  });
});

test('headings, weights and shadows', () => {
  expect(
    tokenStyle({ headingSize: 20, fontWeight: 450, fontWeightBold: 800, shadow: '0 0 4px red' }),
  ).toEqual({
    '--najimu-text-xl': '20px',
    '--najimu-text-2xl': '32px',
    '--najimu-weight-normal': '450',
    '--najimu-weight-medium': '800',
    '--najimu-weight-bold': '800',
    '--najimu-shadow-m': '0 0 4px red',
  });
});

test('the colors of one part, and the height of a line', () => {
  expect(
    tokenStyle({
      surfaceRaised: '#222',
      buttonBorder: { light: '#666', dark: '#999' },
      lineHeight: 1.6,
    }),
  ).toEqual({
    '--najimu-surface-raised': '#222',
    '--najimu-button-border': 'light-dark(#666, #999)',
    '--najimu-line-height': '1.6',
  });
});

test('no shadow is one that is not seen, as `none` breaks a list of shadows', () => {
  expect(tokenStyle({ shadow: 'none', shadowSmall: 'none' })).toEqual({
    '--najimu-shadow-m': '0 0 #0000',
    '--najimu-shadow-s': '0 0 #0000',
  });
});

test('the colors of charts, of which only eight are used', () => {
  expect(tokenStyle({ chartColors: ['accent', { light: '#000', dark: '#fff' }] })).toEqual({
    '--najimu-chart-1': 'var(--najimu-accent-mark)',
    '--najimu-chart-single': 'var(--najimu-accent-mark)',
    '--najimu-chart-2': 'light-dark(#000, #fff)',
  });
  expect(
    Object.keys(tokenStyle({ chartColors: Array.from({ length: 9 }, () => 'red') })),
  ).toHaveLength(9); // with that of the charts of one color, which is the first
});
