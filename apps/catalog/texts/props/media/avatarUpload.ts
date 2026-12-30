/** The descriptions of the props in avatarUpload of media. */
export default {
  'With corners: a team, a project or a company, where a circle is a person.': {
    ja: '角のある形にします。チーム・プロジェクト・会社に使い、丸は人に使います。',
    zh: '带角的形状：用于团队、项目或公司，圆形则表示人。',
  },
  'Whose picture it is. Its first letters show while there is none.': {
    ja: '誰の画像かを表す名前。画像がない間は、名前の頭文字が出ます。',
    zh: '图片属于谁。没有图片时显示名字的首字母。',
  },
  'The picture as it is kept now.': { ja: '今保存されている画像。', zh: '当前保存的图片。' },
  'Gets the picture that was cut, to send it where the app keeps pictures. While its promise is not settled the button turns; when it rejects, the person is told and can press again.':
    {
      ja: '切り抜いた画像を受け取ります。アプリが画像を置く場所へ、ここから送ります。返した Promise が終わるまでボタンは待っている印になり、reject されたときは失敗が伝えられて、もう一度押せます。',
      zh: '接收裁剪好的图片，由应用把它发送到保存图片的地方。返回的 Promise 结束之前，按钮显示等待状态；被拒绝时会告知用户，并且可以再按一次。',
    },
  'With it there is a button that takes the picture away. It waits and fails as `onSave` does.': {
    ja: '渡すと、画像を削除するボタンが出ます。待ち方と失敗の伝え方は `onSave` と同じです。',
    zh: '传入后会出现删除图片的按钮。等待和失败的方式与 `onSave` 相同。',
  },
  'The sides of the saved picture, in pixels.': {
    ja: '保存する画像の 1 辺の長さ。単位はピクセルです。',
    zh: '保存的图片的边长，单位为像素。',
  },
  'Its format, or several, the best first: a browser that cannot write one takes the next.': {
    ja: '保存する形式。いくつか渡すときは、使いたい順に並べます。ブラウザーが書き出せない形式は飛ばして、次の形式を使います。',
    zh: '保存的格式。可以传入多个，按优先顺序排列：浏览器无法写出某个格式时，使用下一个。',
  },
  'From 0 to 1, for WebP and JPEG.': {
    ja: 'WebP と JPEG の画質。0 から 1 までの数です。',
    zh: 'WebP 和 JPEG 的质量，取 0 到 1。',
  },
  'The files that can be chosen, as in HTML: `image/png,image/jpeg`. Left out, every picture, with HEIC where there is a decoder.':
    {
      ja: '選べるファイル。HTML と同じ書き方です。例: `image/png,image/jpeg`。省くと、すべての画像を選べます。変換の関数があれば HEIC も選べます。',
      zh: '可以选择的文件，写法与 HTML 相同，例如 `image/png,image/jpeg`。不传时可以选择所有图片；有解码函数时也包括 HEIC。',
    },
  'The largest file that is taken, in bytes. Photos are made smaller in the browser, so few apps need it.':
    {
      ja: '受け取るファイルの大きさの上限。単位はバイトです。写真はブラウザーの中で小さくするので、要るアプリは多くありません。',
      zh: '接收的文件大小上限，单位为字节。照片会在浏览器中缩小，所以很少有应用需要它。',
    },
  'For a file the browser cannot show, such as HEIC: gets its address and gives the address or the bytes of a picture the browser can. It is asked only after the browser failed. In place of `decodeImage` of the `UiProvider`.':
    {
      ja: 'HEIC のようにブラウザーが表示できないファイルを変換する関数です。ファイルの場所を受け取り、ブラウザーが表示できる画像の場所か中身を返します。ブラウザーが表示に失敗したあとにだけ呼びます。`UiProvider` の `decodeImage` の代わりに使います。',
      zh: '用于浏览器无法显示的文件，例如 HEIC：拿到文件的地址，返回浏览器能显示的图片的地址或内容。只在浏览器显示失败之后才会调用。代替 `UiProvider` 的 `decodeImage`。',
    },
  'A button that takes a photo with the camera of the device, where it has one.': {
    ja: '端末のカメラで写真を撮るボタンを出します。カメラのある端末でだけ出ます。',
    zh: '显示一个用设备的相机拍照的按钮，仅在有相机的设备上出现。',
  },
  'A line below the buttons: `PNG, JPEG or WebP`.': {
    ja: 'ボタンの下に出す 1 行。例: `PNG, JPEG or WebP`',
    zh: '按钮下方的一行文字，例如 `PNG, JPEG or WebP`。',
  },
};
