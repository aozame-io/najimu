/** What the `tokens` of `UiProvider` become: the variables of the design system. */
import { expect, test } from 'bun:test';

import { tokenStyle } from '../../../core/src/tokens';

test('one number sets the sizes around it too', () => {
  expect(tokenStyle({ radius: 8, controlHeight: 36, fontSize: 16 })).toEqual({
    '--najimu-radius-s': '8px',
    '--najimu-radius-input': '8px',
    '--najimu-radius-m': '12px',
    '--najimu-control-s': '32px',
    '--najimu-control-m': '36px',
    '--najimu-control-l': '40px',
    '--najimu-control-xl': '48px',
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
