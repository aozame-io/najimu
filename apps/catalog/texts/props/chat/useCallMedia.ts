/** The descriptions of the props in useCallMedia of chat. */
export default {
  'Ends the sharing.': { ja: '共有をやめます。', zh: '结束共享。' },
  'The camera of the last call, as the app keeps it.': {
    ja: '前の通話で使ったカメラ。アプリが覚えておいたものを渡します。',
    zh: '上次通话使用的摄像头，由应用保存。',
  },
  'Whether it begins without sound.': {
    ja: '音を切った状態で始めるか。',
    zh: '是否以静音状态开始。',
  },
  'Whether it begins without a picture: the browser does not ask for the camera then.': {
    ja: '映像を切った状態で始めるか。そのときブラウザーはカメラの許可を求めません。',
    zh: '是否以关闭画面的状态开始：这时浏览器不会请求使用摄像头。',
  },
  'The devices of the last call, as the app keeps them. One that is gone gives way to another.': {
    ja: '前回の通話で使った機器。アプリが覚えておいて渡します。もう無い機器なら別の物を使います。',
    zh: '上次通话使用的设备，由应用保存。设备已不存在时会改用其他设备。',
  },
  'More that is asked of the microphone. Echo and noise are taken out without it.': {
    ja: 'マイクへの追加の指定。反響と雑音は、指定しなくても取り除きます。',
    zh: '对麦克风的额外要求。不指定时也会消除回声和噪音。',
  },
  'More that is asked of the camera: `{ frameRate: 30 }`. Without it, 1,280 by 720 of the front one.':
    {
      ja: 'カメラへの追加の指定。`{ frameRate: 30 }` など。省くと前面カメラの 1,280×720 です。',
      zh: '对摄像头的额外要求：`{ frameRate: 30 }`。省略时使用前置摄像头的 1,280×720。',
    },
  'Both together, to show the person: the `stream` of a `CallTile`.': {
    ja: '音と映像を合わせた物。自分を映すために `CallTile` の `stream` に渡します。',
    zh: '两者合在一起，用于显示本人：即 `CallTile` 的 `stream`。',
  },
  'Whether the picture is of the person, as in a mirror: not from the back camera of a phone.': {
    ja: '本人の映像を鏡のように映すか。スマホの背面カメラでは false です。',
    zh: '画面是否像镜子一样显示本人：手机后置摄像头时不是。',
  },
  '`asking`: the person chooses what to share.': {
    ja: '`asking` は、利用者が共有する物を選んでいるところです。',
    zh: '`asking`：用户正在选择要共享的内容。',
  },
  'What is shared, with its sound where the browser gives it.': {
    ja: '共有している映像。ブラウザーが渡せば音も入ります。',
    zh: '正在共享的内容，浏览器提供时也包含声音。',
  },
  'Why it did not start, until the next start.': {
    ja: '始められなかった理由。次に始めるまで残ります。',
    zh: '未能开始的原因，保留到下次开始。',
  },
  'False where the browser cannot do it, as on most phones: leave the button out. Known only in the browser.':
    {
      ja: '多くのスマホのように、使えないブラウザーでは false。そのときはボタンを出しません。ブラウザーの中でだけわかります。',
      zh: '浏览器不支持时为 false，多数手机如此：这时不要显示按钮。只有在浏览器中才能知道。',
    },
  'Call it from a press: browsers let the person choose only then.': {
    ja: '押したときの処理から呼びます。ブラウザーはそのときしか、共有する物を選ばせません。',
    zh: '请在按下时调用：浏览器只在那时允许用户选择。',
  },
};
