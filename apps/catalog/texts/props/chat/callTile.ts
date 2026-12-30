/** The descriptions of the props in callTile of chat. */
export default {
  'The picture and the sound, as they come from the connection of the app.': {
    ja: '映像と音。アプリの接続から受け取ったものをそのまま渡します。',
    zh: '画面和声音，即应用的连接收到的内容。',
  },
  'The address of a picture of them, for while the camera is off. Without one, the first letters of the name.':
    {
      ja: 'カメラがオフの間に出す、本人の画像のアドレス。無いときは名前の頭文字が出ます。',
      zh: '摄像头关闭时显示的头像地址。没有时显示姓名的首字母。',
    },
  'Whether the picture is turned as in a mirror. Left out, that of `mine` is. `false` for the back camera of a phone.':
    {
      ja: '映像を鏡のように左右逆にするか。省くと `mine` の映像だけ逆にします。スマートフォンの背面のカメラでは `false` にします。',
      zh: '画面是否像镜子一样左右翻转。省略时只翻转 `mine` 的画面。手机后置摄像头请用 `false`。',
    },
  'The person at the screen: seen as in a mirror, and not heard.': {
    ja: '画面の前の本人。鏡のように映り、声は鳴らしません。',
    zh: '屏幕前的本人：像镜子一样显示，不播放声音。',
  },
  'It is a screen that `name` shares: shown whole, and large.': {
    ja: '`name` が共有している画面。端を切らずに、大きく見せます。',
    zh: '`name` 共享的屏幕：完整并放大显示。',
  },
  'The camera is off. Left out, it is seen from the `stream`, which the browser of the others may only tell late: until then the last picture stands still.':
    {
      ja: 'カメラがオフ。省くと `stream` から判断しますが、相手のブラウザーが気づくのが遅いことがあり、それまでは最後の映像が止まったまま残ります。',
      zh: '摄像头已关闭。省略时根据 `stream` 判断，但对方的浏览器可能很晚才察觉，在此之前最后的画面会停在那里。',
    },
  'Whether their voice is heard now: a line goes around them.': {
    ja: '今話しているか。話している間は線で囲みます。',
    zh: '现在是否在说话：说话时周围有边框。',
  },
  'Said only when it is not `good`.': {
    ja: '`good` でないときだけ伝えます。',
    zh: '只在不是 `good` 时提示。',
  },
  'Whether it is shown large. With `onPinnedChange`, a button changes it.': {
    ja: '大きく見せているか。`onPinnedChange` を渡すと、切り替えるボタンが出ます。',
    zh: '是否放大显示。传入 `onPinnedChange` 时会有切换按钮。',
  },
  'More over the picture, at its top: a `Badge`, a `Menu`.': {
    ja: '映像の上の端に足すもの。`Badge` や `Menu` など。',
    zh: '画面顶部的其他内容：`Badge`、`Menu`。',
  },
  'The button was pressed. Called with whether it is to be large now.': {
    ja: 'ボタンが押されました。これから大きくするかを渡します。',
    zh: '按下了按钮。传入接下来是否放大。',
  },
  'The name of the person, below the picture.': {
    ja: '映像の下に出る、その人の名前。',
    zh: '显示在画面下方的人名。',
  },
  'Their microphone is muted.': {
    ja: 'マイクをミュートにしています。',
    zh: '此人的麦克风已静音。',
  },
  'They raised a hand.': { ja: '手を挙げています。', zh: '此人举了手。' },
  'The same as long as they are there. A shared screen has one of its own: `ada-screen`.': {
    ja: '参加している間は変わらない id。画面共有には別の id を付けます。`ada-screen` など。',
    zh: '在通话期间保持不变的 id。共享的屏幕有自己的 id：`ada-screen`。',
  },
};
