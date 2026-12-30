/** The descriptions of the props in deviceFrame of devtools. */
export default {
  'The id of a device in the list, such as `iphone18pro`, `pixel11` or `macbookair13`; or the size of its screen, for one that is not in it. `devices` has them all with their names.':
    {
      ja: '一覧にある機種の id。`iphone18pro`、`pixel11`、`macbookair13` など。一覧にない機種では、画面の大きさを渡します。`devices` に全機種が名前付きで入っています。',
      zh: '列表中机型的 id，例如 `iphone18pro`、`pixel11`、`macbookair13`；不在列表中的机型则传入屏幕的尺寸。`devices` 中有全部机型及其名称。',
    },
  'What is on the screen. A picture, a video or an `<iframe>` fills it; anything else has the size of the real screen to lay itself out in, and gets smaller with the device.':
    {
      ja: '画面に映すもの。写真、動画、`<iframe>` は画面いっぱいに広がります。ほかのものは本物と同じ大きさの画面に並び、端末と一緒に縮みます。',
      zh: '屏幕上显示的内容。图片、视频和 `<iframe>` 会铺满屏幕；其他内容按真实屏幕的大小排版，再随设备一起缩小。',
    },
  'A phone or a tablet on its side.': {
    ja: 'スマートフォンやタブレットを横にします。',
    zh: '把手机或平板横放。',
  },
  'How wide the whole device is drawn, in pixels. Left out, it is as large as its screen says. It is never wider than its place on the page.':
    {
      ja: '端末全体を描く幅（px）。省くと、画面の大きさから決まる実寸になります。置いた場所の幅は超えません。',
      zh: '整个设备绘制的宽度（像素）。省略时按屏幕的实际尺寸绘制。不会超出所在位置的宽度。',
    },
  'The color of the screen where nothing is on it, and of the strip beside the camera of a phone.':
    {
      ja: '画面の何もない所と、スマートフォンのカメラの横の帯の色。',
      zh: '屏幕空白处以及手机摄像头两侧区域的颜色。',
    },
  'The side it is seen from: `left`, `right`, `above`, `below` or `corner`, or degrees up to 75. `x` tips it, more than 0 faces up; `y` turns it, more than 0 faces right.':
    {
      ja: 'どこから見るか。`left`、`right`、`above`、`below`、`corner` か、75 までの角度。`x` は上下の傾きで、0 より大きいと上を向きます。`y` は左右の向きで、0 より大きいと右を向きます。',
      zh: '从哪一侧看：`left`、`right`、`above`、`below`、`corner`，或最大 75 的角度。`x` 是上下倾斜，大于 0 时朝上；`y` 是左右转动，大于 0 时朝右。',
    },
  'Lets the user turn it, by dragging or with the arrow keys: called with the new `angle`. While it is given, a press on the device turns it, and does not reach what is on the screen.':
    {
      ja: '使う人がドラッグか矢印キーで向きを変えられるようにします。新しい `angle` を渡して呼ばれます。渡している間は、端末を押すと向きが変わり、画面の中のものは押せません。',
      zh: '让用户通过拖动或方向键转动它，调用时传入新的 `angle`。传入期间，按住设备会转动它，无法点到屏幕上的内容。',
    },
  'The height of its screen in CSS pixels.': {
    ja: '画面の高さ。CSS ピクセルで書きます。',
    zh: '屏幕的高度，以 CSS 像素为单位。',
  },
  'What the device is called.': { ja: '機器の名前。', zh: '设备的名称。' },
  'Its screen in CSS pixels, upright for a phone or a tablet.': {
    ja: '画面の大きさ（CSS ピクセル）。スマホとタブレットは縦向きの値です。',
    zh: '屏幕大小（CSS 像素），手机和平板为竖屏时的值。',
  },
  'What it is drawn as. Left out, the size decides.': {
    ja: '何の形で描くか。省くと大きさで決まります。',
    zh: '绘制成哪种设备。省略时由大小决定。',
  },
};
