/** ロゴ（apps/site/logo.ts）。上のバー、favicon、README で同じ線を使う */
import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { FAVICON, LOGO_SVG } from '../../apps/site/logo';

describe('ロゴ', () => {
  test('README の画像は、サイトで使うものと同じ', async () => {
    expect(await Bun.file(join(import.meta.dir, '../../apps/site/logo.svg')).text()).toBe(
      `${LOGO_SVG}\n`,
    );
  });

  test('favicon は、明るい画面と暗い画面のアクセント色で描く', async () => {
    const base = await Bun.file(
      join(import.meta.dir, '../../packages/theme/src/tokens/base.css'),
    ).text();
    const inks = ['ink-900', 'ink-100'].map(
      (name) => new RegExp(`--najimu-base-${name}: (#\\w+);`, 'u').exec(base)?.[1],
    );
    expect([...decodeURIComponent(FAVICON).matchAll(/#\w{6}/gu)].map(([hex]) => hex)).toEqual(
      inks.map(String),
    );
  });
});
