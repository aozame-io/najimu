import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { parseBlocks, resolveToken, tokensOf, type Theme } from '../../theme/readTokens';
import { TOKENS } from '../../theme/tokenNames';

const read = (file: string): Promise<string> =>
  Bun.file(join(import.meta.dir, '../../theme/src/tokens', file)).text();
const base = await read('base.css');
const purpose = await read('purpose.css');
const all = { light: tokensOf(base + purpose, 'light'), dark: tokensOf(base + purpose, 'dark') };
const THEMES = ['light', 'dark'] as const;

function names(css: string): string[] {
  const keys = parseBlocks(css).flatMap(({ vars }) => vars.keys().toArray());
  return [...new Set(keys)];
}

/** Relative luminance and contrast, as WCAG 2 defines them. */
function luminance(hex: string): number {
  const full = hex.length === 4 ? hex.replaceAll(/[\da-f]/giu, '$&$&') : hex;
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** `color-mix(in srgb, <hex> N%, <hex or transparent>)`, over a background when it lets that through. */
function over(value: string, background: string): string {
  const mix = /^color-mix\(in srgb, (?<hex>#\w+) (?<pct>\d+)%, (?<with>#\w+|transparent)\)$/u.exec(
    value,
  )?.groups;
  if (mix === undefined) return value;
  const part = (hex: string, i: number): number =>
    Number.parseInt(
      (hex.length === 4 ? hex.replaceAll(/[\da-f]/giu, '$&$&') : hex).slice(i, i + 2),
      16,
    );
  const a = Number(mix['pct']) / 100;
  const other = mix['with'] === 'transparent' ? background : (mix['with'] ?? '');
  return `#${[1, 3, 5]
    .map((i) => Math.round(part(mix['hex'] ?? '', i) * a + part(other, i) * (1 - a)))
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')}`;
}
/** `on` is what lies under a color that lets it through. */
function contrast(theme: Theme, fg: string, bg: string, on = '--najimu-surface'): number {
  const surface = resolveToken(all[theme], on);
  const [a, b] = [fg, bg].map((n) => luminance(over(resolveToken(all[theme], n), surface)));
  return (Math.max(a ?? 0, b ?? 0) + 0.05) / (Math.min(a ?? 0, b ?? 0) + 0.05);
}

describe('names', () => {
  test('every purpose token is explained in the catalog, and nothing else is', () => {
    const explained = Object.values(TOKENS).flatMap((group) => Object.keys(group));
    expect(explained.toSorted()).toEqual(names(purpose).toSorted());
  });

  test('purpose tokens point at base values that exist, and every base value is used', () => {
    const used = new Set([...purpose.matchAll(/--najimu-base-[\w-]+/gu)].map(([name]) => name));
    expect([...used].toSorted()).toEqual(names(base).toSorted());
  });

  test('each color of the light theme is set for the dark one too, unless it is the same there', () => {
    const [, light, dark] = parseBlocks(purpose);
    const same = [...(light?.vars.keys() ?? [])].filter((name) => dark?.vars.has(name) !== true);
    expect(same).toEqual(['--najimu-preview-bg', '--najimu-shadow-s', '--najimu-backdrop']);
  });
});

test('in the dark, what lies higher is lighter', () => {
  const steps = [
    '--najimu-bg',
    '--najimu-surface',
    '--najimu-surface-raised',
    '--najimu-surface-hover',
    '--najimu-border',
  ];
  const light = steps.map((name) => luminance(over(resolveToken(all.dark, name), '')));
  expect(light).toEqual(light.toSorted((a, b) => a - b));
});

describe('sizes', () => {
  test('no text is smaller than 12px', () => {
    const sizes = Object.keys(TOKENS.text).map((n) => Number.parseInt(all.light.get(n) ?? '', 10));
    expect(Math.min(...sizes)).toBe(12);
  });

  test('scales go up', () => {
    (['text', 'weight', 'space', 'icon', 'control', 'layer'] as const).forEach((group) => {
      // The fill, the style and the ends of the icons are no sizes
      const sizes = Object.keys(TOKENS[group])
        .filter((n) => !/^--najimu-icon-(?:tone|solid|cap|join)$/u.test(n))
        .map((n) => Number.parseInt(all.light.get(n) ?? '', 10));
      expect(sizes).toEqual(sizes.toSorted((a, b) => a - b));
    });
  });
});

const ON_SURFACES = [
  '--najimu-bg',
  '--najimu-surface',
  '--najimu-surface-raised',
  '--najimu-surface-hover',
];
const SOFT = ['accent', 'danger', 'success', 'warning'].map((name) => `--najimu-${name}`);
/** Text people read. AAA (WCAG 1.4.6) */
const READ: [string, string][] = [
  ...['--najimu-text', '--najimu-text-muted'].flatMap((fg) =>
    ON_SURFACES.map((bg): [string, string] => [fg, bg]),
  ),
  ...['--najimu-danger', '--najimu-success', '--najimu-warning'].flatMap(
    (fg): [string, string][] => [
      [fg, '--najimu-bg'],
      [fg, '--najimu-surface'],
      [fg, `${fg}-soft`],
    ],
  ),
  ...Object.keys(TOKENS.code).map((fg): [string, string] => [fg, '--najimu-surface']),
  ['--najimu-on-danger', '--najimu-danger'],
  ['--najimu-bar-text', '--najimu-bar-bg'],
  ['--najimu-bar-hover', '--najimu-bar-bg'],
  ['--najimu-input-text', '--najimu-input-bg'],
];
/** Labels in the accent color, which is Najimu's own: links, the selected tab, the main button. AA */
const ACCENT: [string, string][] = [
  ...ON_SURFACES.map((bg): [string, string] => ['--najimu-accent', bg]),
  ['--najimu-accent', '--najimu-accent-soft'],
  ['--najimu-on-accent', '--najimu-accent'],
  ['--najimu-bar-selected', '--najimu-bar-bg'],
];
/** What shows where a control is, or that it is on (WCAG 1.4.11), and the focus (2.4.13). */
const PARTS: [string, string][] = [
  ...ON_SURFACES.flatMap((bg): [string, string][] => [
    ['--najimu-input-border', bg],
    ['--najimu-switch-off', bg],
    ['--najimu-switch-on', bg],
    ['--najimu-accent', bg],
  ]),
  ['--najimu-switch-knob', '--najimu-switch-off'],
  ['--najimu-switch-knob', '--najimu-switch-on'],
];

describe.each(THEMES)('contrast in the %s theme', (theme) => {
  test.each([
    ['text', 7, READ],
    ['the accent color', 4.5, ACCENT],
    ['parts of controls', 3, PARTS],
  ] as const)('%s: %d:1', (_, least, pairs) => {
    const low = pairs
      .map(([fg, bg]) => ({ pair: `${fg} on ${bg}`, ratio: contrast(theme, fg, bg) }))
      .filter(({ ratio }) => ratio < least)
      .map(({ pair, ratio }) => `${pair}: ${ratio.toFixed(2)}`);
    expect(low).toEqual([]);
  });
});

test.each(THEMES)(
  'soft fills of the %s theme keep their text readable on the page and on surfaces',
  (theme) => {
    // Not on the hover color: a fill takes its place, it does not lie on it
    const low = SOFT.flatMap((fg) =>
      ['--najimu-bg', '--najimu-surface'].map((on) => ({
        fg,
        on,
        ratio: contrast(theme, fg, `${fg}-soft`, on),
      })),
    )
      .filter(({ fg, ratio }) => ratio < (fg === '--najimu-accent' ? 4.5 : 7))
      .map(({ fg, on, ratio }) => `${fg} on its fill on ${on}: ${ratio.toFixed(2)}`);
    expect(low).toEqual([]);
  },
);

describe('phones', () => {
  test('the sizes for a finger come after the ordinary ones, and are larger', async () => {
    const entry = await Bun.file(join(import.meta.dir, '../../theme/src/tokens.css')).text();
    expect(entry.indexOf('tokens/touch.css')).toBeGreaterThan(entry.indexOf('tokens/purpose.css'));
    const [coarse] = parseBlocks(await read('touch.css'));
    const [sizes] = parseBlocks(purpose);
    ['s', 'm', 'l', 'xl'].forEach((size) => {
      const name = `--najimu-control-${size}`;
      expect(Number.parseInt(coarse?.vars.get(name) ?? '', 10)).toBeGreaterThan(
        Number.parseInt(sizes?.vars.get(name) ?? '', 10),
      );
    });
  });

  test('where lines go from right to left, the covered sides of the device change places', async () => {
    const [sizes] = parseBlocks(purpose);
    const rightToLeft = parseBlocks(await read('touch.css')).at(-1);
    expect(rightToLeft?.vars.get('--najimu-safe-start')).toBe(sizes?.vars.get('--najimu-safe-end'));
    expect(rightToLeft?.vars.get('--najimu-safe-end')).toBe(sizes?.vars.get('--najimu-safe-start'));
  });
});
