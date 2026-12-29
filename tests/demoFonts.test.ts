/** 説明動画の書体（scripts/demo/fonts.ts）。 */
import { describe, expect, test } from 'bun:test';

import { demoFonts } from '../scripts/demo/fonts';

const fonts = await demoFonts();
const sheet = (await fonts.answer('/demo-fonts/all.css')?.text()) ?? '';

describe('説明動画の書体', () => {
  test('部品と見本アプリが名前を挙げる書体を、全部持っている', () => {
    const names = new Set(
      Array.from(sheet.matchAll(/font-family: "([^"]+)";/gu), ([, name]) => name),
    );
    ['Najimu Sans', 'Najimu Mono', 'Noto Sans JP', 'Noto Sans JP Variable', 'Nunito'].forEach(
      (name) => {
        expect(names).toContain(name);
      },
    );
    // 読めるまでの間に、機械の書体で描かせない
    expect(sheet).not.toContain('font-display: swap');
  });

  test('CSS に書いたファイルが、どれも読める', async () => {
    const paths = [
      ...new Set(Array.from(sheet.matchAll(/url\("([^"]+)"\)/gu), ([, path = '']) => path)),
    ];
    expect(paths.length).toBeGreaterThan(200);
    const heads = await Promise.all(
      paths.map(async (path) => {
        const bytes = await fonts.answer(path)?.bytes();
        return new TextDecoder().decode(bytes?.subarray(0, 4));
      }),
    );
    // woff2 の頭の 4 文字
    expect(new Set(heads)).toEqual(new Set(['wOF2']));
  });

  test('ほかのアドレスには答えず、サイトの CSS からは書体だけを外す', () => {
    expect(fonts.answer('/fonts/ja.css')).toBeUndefined();
    expect(fonts.without('@font-face{font-family:"A";src:url("a")}\n:root{color:red}')).toBe(
      '\n:root{color:red}',
    );
    expect(fonts.into('<head></head>')).toContain('href="/demo-fonts/all.css"');
  });
});
