/** The descriptions of the props in cropPicture of media. */
export default {
  'In pixels. Left out, every pixel of the picture that is in the frame. The height follows from the shape.':
    {
      ja: 'ピクセルで表します。省くと、枠に入っている画像の元の細かさのまま書き出します。高さは形から決まります。',
      zh: '单位为像素。省略时保留框内图片的全部像素。高度由形状决定。',
    },
  'The format, or several, the best first: a browser that cannot write one takes the next. Else a PNG.':
    {
      ja: '書き出す形式。複数なら良い順に並べ、書けないブラウザーは次を使います。省くと PNG です。',
      zh: '格式，或按优先顺序列出的多个格式：浏览器无法写出某种格式时使用下一个。省略时为 PNG。',
    },
  'What shows through where the picture is clear, in a JPEG, which has no clear pixels. Any CSS color.':
    {
      ja: 'JPEG は透明にできないので、透けている所に出す色。CSS の色なら何でも使えます。',
      zh: 'JPEG 没有透明像素，这里指定透明处显示的颜色。可用任意 CSS 颜色。',
    },
};
