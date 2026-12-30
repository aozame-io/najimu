/**
 * 説明動画の書体（どれも SIL OFL 1.1）。撮るときだけ読ませるもので、ガイドにもパッケージにも入らない。
 *
 * `as` は、部品と見本アプリ（apps/samples/shared/looks.ts）の指定にある名前。
 */
import { filmFonts } from '@aozame/dev-tools/film';

const NAJIMU = import.meta.resolve('@najimu/theme/fonts.css');

/** 書体の指定が無い要素は、ブラウザーの決めた書体になる。それも読み込んだ書体にする */
const PLAIN = `
:where(code, pre, kbd, samp) { font-family: "Najimu Mono", "Noto Sans JP Variable", monospace; }
:where(button, input, select, textarea) { font-family: "Najimu Sans", "Noto Sans JP Variable", sans-serif; }`;

export const demoFonts = (): ReturnType<typeof filmFonts> =>
  filmFonts(
    [
      {
        css: import.meta.resolve('@fontsource-variable/noto-sans-jp/index.css'),
        as: ['Noto Sans JP Variable', 'Noto Sans JP'],
        // ガイドも同じ名前の書体を読む（apps/site/japaneseFont.ts）。太さの範囲を、それにそろえる
        weight: '400 700',
      },
      {
        css: import.meta.resolve('@fontsource-variable/noto-serif-jp/index.css'),
        as: ['Iowan Old Style', 'Noto Serif JP'],
      },
      { css: import.meta.resolve('@fontsource-variable/nunito/index.css'), as: ['Nunito'] },
      { css: NAJIMU },
      // 等幅の指定の先頭にある名前
      { css: NAJIMU, family: 'Najimu Mono', as: ['SFMono-Regular'] },
    ],
    // ガイドの見本の中の iframe はスクリプトが動かず、書体を足せない。英語だけの小さな見本
    { css: PLAIN, skipFrame: (url) => url.startsWith('about:') },
  );
