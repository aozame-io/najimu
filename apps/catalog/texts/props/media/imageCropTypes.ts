/** The descriptions of the props in imageCropTypes of media. */
export default {
  'Why the picture could not be opened, when it has `failed`.': {
    ja: '`failed` のとき、画像を開けなかった理由。',
    zh: '状态为 `failed` 时，图片无法打开的原因。',
  },
  'The most that `zoom` can be for this picture.': {
    ja: 'この画像で `zoom` をどこまで上げられるか。',
    zh: '这张图片的 `zoom` 最大值。',
  },
  'The height of that picture, in pixels.': {
    ja: 'その画像の高さ。ピクセルです。',
    zh: '该图片的高度，以像素为单位。',
  },
  'Sets how large the picture is, up to `maxZoom`.': {
    ja: '画像の大きさを決めます。上限は `maxZoom` です。',
    zh: '设置图片的放大程度，最大为 `maxZoom`。',
  },
  'Turns the picture as in a mirror.': {
    ja: '画像を鏡のように裏返します。',
    zh: '像镜子一样翻转图片。',
  },
  'Gives the frame another shape, its width by its height.': {
    ja: '枠の形を変えます。幅を高さで割った数を渡します。',
    zh: '更改取景框的形状，传入宽除以高的值。',
  },
  'Goes to a crop that was kept before.': {
    ja: '前に覚えておいた切り抜き方に戻します。',
    zh: '恢复到之前保存的裁剪方式。',
  },
  'How the picture is cut now.': { ja: '今の切り抜き方。', zh: '当前的裁剪状态。' },
  'What changes it.': { ja: 'それを変えるための関数。', zh: '用来更改它的函数。' },
  'Width by height of the frame: `1`, `16 / 9`.': {
    ja: '枠の幅と高さの比。`1` や `16 / 9` など。',
    zh: '裁剪框的宽高比：`1`、`16 / 9`。',
  },
  'How near it can come: `5` shows a part a fifth as wide as at the start.': {
    ja: 'どこまで大きくできるか。`5` なら、最初の 5 分の 1 の幅まで寄れます。',
    zh: '最多能放大多少：`5` 表示可显示到初始宽度的五分之一。',
  },
  'A larger picture is made smaller before anything else, to this many pixels on its longer side.':
    {
      ja: 'これより大きい画像は、先に縮めます。長い辺のピクセル数です。',
      zh: '更大的图片会先缩小，使长边不超过这个像素数。',
    },
  'Where it starts. Left out, as much of the picture as fits, from its middle.': {
    ja: '始めの位置。省くと、画像の真ん中から、入るだけ大きく写します。',
    zh: '起始位置。省略时从图片中央开始，尽可能多地显示。',
  },
  'For `ImageCrop`: what it draws from.': {
    ja: '`ImageCrop` に渡す、描く元の画像。',
    zh: '供 `ImageCrop` 使用：绘制的来源。',
  },
  '`empty` without a picture, then `loading` until it is `ready` or has `failed`.': {
    ja: '画像が無いときは `empty`、読んでいる間は `loading`、その後 `ready` か `failed` になります。',
    zh: '没有图片时为 `empty`，读取时为 `loading`，之后为 `ready` 或 `failed`。',
  },
  'The part of `crop.rotation` on top of the quarter turns, from -45 to 45: what `tiltTo` set.': {
    ja: '90 度ごとの回転を除いた、`crop.rotation` の傾き。-45 から 45 で、`tiltTo` で決めます。',
    zh: '`crop.rotation` 中除去 90 度整转后的部分，从 -45 到 45：由 `tiltTo` 设置。',
  },
  'Width by height of the frame, as it is now.': {
    ja: '今の枠の幅と高さの比。',
    zh: '裁剪框当前的宽高比。',
  },
  'The size of the picture that is cut from, in pixels, after it was made smaller.': {
    ja: '切り取る元の画像の大きさ（ピクセル）。縮めた後の大きさです。',
    zh: '裁剪来源图片的大小（像素），为缩小之后的大小。',
  },
  'There is a step to take back.': { ja: '戻せる操作があります。', zh: '有可以撤销的步骤。' },
  'It is not as it started.': { ja: '最初の状態から変わっています。', zh: '与初始状态不同。' },
  'The picture is at an address, which may answer another time. A file that `failed` stays as it is.':
    {
      ja: '画像がアドレスで渡されていて、もう一度読めるかもしれません。`failed` になったファイルは読み直しても同じです。',
      zh: '图片来自某个地址，下次可能成功。`failed` 的文件重试也不会改变。',
    },
  'The picture follows by this much of the width of the frame: `moveBy(0.1, 0)` shows more of its left.':
    {
      ja: '枠の幅に対する割合だけ画像を動かします。`moveBy(0.1, 0)` で、画像の左側がもっと見えます。',
      zh: '按裁剪框宽度的比例移动图片：`moveBy(0.1, 0)` 会显示更多左侧内容。',
    },
  'Times as large, around a point of the frame (from its middle, in widths of the frame).': {
    ja: '何倍にするか。枠の中の点を中心にします。点は枠の真ん中からの距離を、枠の幅に対する割合で書きます。',
    zh: '放大的倍数，以框内某一点为中心（从中央算起，以框的宽度为单位）。',
  },
  'Degrees more, clockwise, around a point of the frame.': {
    ja: '枠の中の点を中心に、時計回りに何度回すか。',
    zh: '以框内某一点为中心，顺时针再旋转多少度。',
  },
  'A quarter turn: `1` clockwise, `-1` the other way.': {
    ja: '90 度回します。`1` で時計回り、`-1` で反時計回り。',
    zh: '旋转 90 度：`1` 为顺时针，`-1` 为逆时针。',
  },
  'The small turn that sets a horizon straight, from -45 to 45, on top of the quarter turns.': {
    ja: '水平を直すための小さな傾き。90 度ごとの回転に足します。-45 から 45。',
    zh: '用于校正水平的小角度，从 -45 到 45，叠加在 90 度整转之上。',
  },
  'A step back. Moves that follow each other closely count as one.': {
    ja: '1 つ戻します。続けて動かした分は、まとめて 1 つと数えます。',
    zh: '撤销一步。紧接着的连续移动算作一步。',
  },
  'As it started. This can be taken back too.': {
    ja: '最初に戻します。これも取り消せます。',
    zh: '恢复初始状态。此操作也可撤销。',
  },
  'Reads the picture again after it `failed`.': {
    ja: '`failed` の後に、画像を読み直します。',
    zh: '`failed` 之后重新读取图片。',
  },
  'The new file. Rejects while there is no picture.': {
    ja: '切り取った新しいファイル。画像が無い間は失敗します。',
    zh: '裁剪后的新文件。没有图片时会失败。',
  },
};
