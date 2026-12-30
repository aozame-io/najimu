/** The descriptions of the props in camera of ui. */
export default {
  'The format: `image/jpeg`. A browser that cannot write it gives a PNG, and the `type` of the blob says so.':
    {
      ja: '写真の形式。省くと `image/jpeg` です。その形式で書き出せないブラウザーでは PNG になり、`blob` の `type` で分かります。',
      zh: '照片的格式：`image/jpeg`。不能写出该格式的浏览器会给出 PNG，可从 `blob` 的 `type` 得知。',
    },
  'From 0 to 1, for WebP and JPEG: 0.92.': {
    ja: 'WebP と JPEG の画質。0 から 1 までで、省くと 0.92 です。',
    zh: '0 到 1，用于 WebP 和 JPEG：0.92。',
  },
  'The height of the picture, in pixels.': {
    ja: '画像の高さ。ピクセルです。',
    zh: '画面的高度，以像素为单位。',
  },
  'The file. It says nothing of where it was taken.': {
    ja: '画像のファイル。撮った場所の情報は入っていません。',
    zh: '文件本身，不包含拍摄地点。',
  },
  'In pixels.': { ja: 'ピクセルで表します。', zh: '单位为像素。' },
  '`front` looks at the person, `back` at what is before them. A computer mostly has one camera, which does for both.':
    {
      ja: '`front` は使う人の側、`back` は向こう側のカメラ。パソコンのカメラはたいてい 1 つなので、どちらでも同じです。',
      zh: '`front` 朝向用户，`back` 朝向前方。电脑大多只有一个摄像头，两者相同。',
    },
  'The size of the picture, in pixels, for a device that is held sideways.': {
    ja: '端末を横に持ったときの映像の大きさ（ピクセル）。',
    zh: '设备横持时的画面大小（像素）。',
  },
  'One camera and no other, by the name the browser gave it.': {
    ja: 'このカメラだけを使います。ブラウザーが付けた id で指定します。',
    zh: '只使用这一个摄像头，以浏览器给出的 id 指定。',
  },
};
