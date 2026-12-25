// CSS Modules（`*.module.css`）は class 名の表を default で返す。
// 下の `*.css` より先に書く（どちらにも当たるとき、先に書いた方が使われる）
declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

// CSS などの副作用 import に型を付ける（noUncheckedSideEffectImports で落ちないように）
declare module '*.css';

declare module 'subset-font' {
  export default function subsetFont(
    font: Buffer,
    text: string,
    options: {
      targetFormat: 'woff2';
      variationAxes?: Record<string, { min: number; max: number }>;
    },
  ): Promise<Buffer<ArrayBuffer>>;
}
