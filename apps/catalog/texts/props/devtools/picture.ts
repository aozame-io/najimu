/** The descriptions of the props in picture of devtools. */
export default {
  'Pixels of the picture for one of the page. A very large picture gets fewer: see `maxPixels`. Default: 2.':
    {
      ja: 'ページの 1 ピクセルを画像の何ピクセルにするか。とても大きな画像では減らします（`maxPixels`）。省くと 2 です。',
      zh: '页面的一个像素对应图片的几个像素。非常大的图片会减少（见 `maxPixels`）。默认为 2。',
    },
  'How many pixels a `png` or a `webp` has at most, all together. The default, 4096 × 4096, is the most that an iPhone draws. Other browsers draw more, so that a long page can stay sharp.':
    {
      ja: '`png` と `webp` の画素数の上限（縦×横）。省くと、iPhone で描ける上限の 4096 × 4096 です。ほかのブラウザーはもっと描けるので、上げれば長いページも細かいまま保存できます。',
      zh: '`png` 和 `webp` 的像素总数上限。默认为 iPhone 能绘制的上限 4096 × 4096。其他浏览器能绘制更多，提高它可以让很长的页面保持清晰。',
    },
  'Space around it, in pixels of the page, so that a shadow is in the picture. Default: 0.': {
    ja: '周りに取る余白。影まで画像に入れるときに使います。単位はページのピクセルで、省くと 0 です。',
    zh: '四周的空间，让阴影也进入图片。单位是页面的像素，默认为 0。',
  },
  'A CSS color behind it. Without one, it is see-through where the element paints nothing.': {
    ja: '背景に塗る CSS の色。省くと、要素が何も塗っていない所は透明になります。',
    zh: '背后的 CSS 颜色。省略时，元素没有绘制的地方是透明的。',
  },
};
