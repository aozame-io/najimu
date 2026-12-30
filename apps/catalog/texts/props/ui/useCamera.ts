/** The descriptions of the props in useCamera of ui. */
export default {
  'The camera to begin with: `back`.': {
    ja: '最初に使うカメラ。省くと `back` です。',
    zh: '最先使用的相机：`back`。',
  },
  'Another place the picture comes from, in place of the camera: for a test, or for an app in a shell of its own.':
    {
      ja: 'カメラの代わりに使う映像。テストや、独自の枠の中で動くアプリに使います。',
      zh: '代替相机的画面来源：用于测试，或运行在自有外壳中的应用。',
    },
  'The size of the picture to ask for, in pixels: 1,920 by 1,080. The browser gives the nearest it has.':
    {
      ja: 'カメラに求める映像の大きさ。単位はピクセルで、省くと 1,920 × 1,080 です。ブラウザーはいちばん近い大きさを使います。',
      zh: '向相机请求的画面大小，单位为像素：1,920 × 1,080。浏览器会使用最接近的大小。',
    },
  'Told why there is no camera.': {
    ja: 'カメラを使えない理由を受け取ります。',
    zh: '接收没有相机的原因。',
  },
  'The height of the picture to ask for, in pixels.': {
    ja: '求める画像の高さ。ピクセルです。',
    zh: '请求的画面高度，以像素为单位。',
  },
  'Turns it off.': { ja: 'カメラを切ります。', zh: '关闭摄像头。' },
  'Turns the light on or off.': { ja: 'ライトを点けたり消したりします。', zh: '打开或关闭灯光。' },
  'The `ref` of the video that shows the picture: `<video ref={attach} playsInline muted>`. Keep it on the page while the camera starts.':
    {
      ja: '映像を映す video の `ref`。`<video ref={attach} playsInline muted>` のように渡します。カメラが動き始める間もページに置いたままにします。',
      zh: '显示画面的 video 的 `ref`：`<video ref={attach} playsInline muted>`。摄像头启动期间请保留在页面上。',
    },
  'The video it was given.': { ja: '渡された video 要素。', zh: '所传入的 video 元素。' },
  '`asking`: the browser asks the person, or the camera starts.': {
    ja: '`asking` は、ブラウザーが利用者に許可を求めているか、カメラが動き始めるところです。',
    zh: '`asking`：浏览器正在询问用户，或摄像头正在启动。',
  },
  'Why there is none, until the next start.': {
    ja: '映像が無い理由。次に始めるまで残ります。',
    zh: '没有画面的原因，保留到下次启动。',
  },
  'The camera that is on.': { ja: '今動いているカメラ。', zh: '当前打开的摄像头。' },
  'The size of the picture, in pixels, once it is on. It changes when a phone is turned.': {
    ja: '動いているときの映像の大きさ（ピクセル）。スマホの向きを変えると変わります。',
    zh: '打开后画面的大小（像素）。手机旋转时会改变。',
  },
  'Whether there is another camera to go to.': {
    ja: '切り替えられる別のカメラがあるか。',
    zh: '是否有其他摄像头可切换。',
  },
  'Whether the light is on. Undefined when the camera has none, as on most computers and on front cameras.':
    {
      ja: 'ライトがついているか。ライトの無いカメラでは undefined です。多くのパソコンと前面カメラがそうです。',
      zh: '补光灯是否打开。摄像头没有灯时为 undefined，多数电脑和前置摄像头如此。',
    },
  'Turns it on. Call it from a press, so that the person knows why the browser asks.': {
    ja: 'カメラを動かします。利用者が許可を求められる理由をわかるように、押したときの処理から呼びます。',
    zh: '打开摄像头。请在按下时调用，让用户明白浏览器为何询问。',
  },
  'Goes to the other camera: from the back to the front, or to the next one of a computer.': {
    ja: '別のカメラに切り替えます。スマホでは背面と前面、パソコンでは次のカメラです。',
    zh: '切换到另一个摄像头：从后置到前置，或电脑的下一个摄像头。',
  },
  'What it sees now, as a file. Undefined while it is off.': {
    ja: '今映っている物をファイルにします。止まっている間は undefined です。',
    zh: '把当前画面保存为文件。关闭时为 undefined。',
  },
};
