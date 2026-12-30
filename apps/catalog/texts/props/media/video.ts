/** The descriptions of the props in video of media. */
export default {
  'A WebVTT file.': { ja: 'WebVTT のファイル。', zh: 'WebVTT 文件。' },
  'Its language, as `ja`.': { ja: '言語。`ja` のように書きます。', zh: '语言，写成 `ja`。' },
  'What the menu calls it: `日本語`.': {
    ja: 'メニューに出る名前。例: `日本語`',
    zh: '菜单中显示的名称：`日本語`。',
  },
  'Shows from the start.': { ja: '最初から表示します。', zh: '从一开始就显示。' },
  'The file. For several formats give `sources` instead.': {
    ja: 'ファイル。いくつかの形式で渡すときは、代わりに `sources` を使います。',
    zh: '文件。要给出几种格式时，改用 `sources`。',
  },
  'The same video in several formats, the best first. The browser plays the first it can.': {
    ja: '同じ動画のいくつかの形式。良いものから順に書きます。ブラウザーは再生できる最初のものを再生します。',
    zh: '同一视频的几种格式，最好的在前。浏览器播放它能播放的第一个。',
  },
  'What the video is, for screen readers: `How to brew`.': {
    ja: '何の動画か。読み上げソフト用です。例: `How to brew`',
    zh: '视频的内容，供屏幕阅读器使用：`How to brew`。',
  },
  'A picture that shows until it plays.': {
    ja: '再生するまで出しておく画像。',
    zh: '播放前显示的图片。',
  },
  'Captions or subtitles. With them there is a menu that turns them on.': {
    ja: '字幕。渡すと、表示を切り替えるメニューが出ます。',
    zh: '字幕。给出后会有一个打开字幕的菜单。',
  },
  'Width by height of the picture, as `16 / 9`.': {
    ja: '画面の横と縦の比。`16 / 9` のように書きます。',
    zh: '画面的宽高比，写成 `16 / 9`。',
  },
  'Starts by itself. Browsers allow that only without sound: give `muted` too.': {
    ja: '自動で再生を始めます。ブラウザーは音なしのときだけ許すので、`muted` も付けます。',
    zh: '自动开始播放。浏览器只在静音时允许：同时给出 `muted`。',
  },
  'Starts over at the end.': { ja: '終わったら最初から繰り返します。', zh: '结束后从头开始。' },
  'How much is loaded before it plays.': {
    ja: '再生の前にどこまで読み込むか。',
    zh: '播放前加载多少。',
  },
  'The speeds in the menu.': { ja: 'メニューに出す速度。', zh: '菜单中的速度。' },
  'How far the two buttons beside play go, in seconds.': {
    ja: '再生の横の 2 つのボタンで動く秒数。',
    zh: '播放旁边的两个按钮移动的秒数。',
  },
  'Whether the page shows it wide. The player only has the button: the page changes its layout.': {
    ja: 'ページが広く表示しているかどうか。プレイヤーにあるのはボタンだけで、レイアウトはページが変えます。',
    zh: '页面是否把它显示得很宽。播放器只有按钮：布局由页面改变。',
  },
  'With it there is a theater button. Called with what it should become.': {
    ja: '渡すと、シアター表示のボタンが出ます。切り替えたあとの値が渡されます。',
    zh: '给出后会有影院模式按钮。调用时传入应变成的值。',
  },
  'Said in place of our message, with the same buttons. Also for what only the app knows, such as a failure of its library.':
    {
      ja: '用意された文の代わりに出す文。ボタンは同じものが出ます。ライブラリーの失敗のように、アプリだけが知っている失敗を伝えるときにも使います。',
      zh: '代替默认提示的文字，按钮不变。也用于只有应用知道的失败，例如它的库出错。',
    },
  'Called when the button that tries again is pressed: take a given `error` away here.': {
    ja: 'やり直すボタンが押されたときに呼ばれます。`error` を渡しているなら、ここで消します。',
    zh: '按下重试按钮时调用：如果给了 `error`，在这里把它去掉。',
  },
  'What to show when it cannot be played, in place of the message and the download link.': {
    ja: '再生できないときに、メッセージとダウンロードのリンクの代わりに出すもの。',
    zh: '无法播放时显示的内容，代替提示和下载链接。',
  },
  'Called when it cannot be played, with why.': {
    ja: '再生できないときに呼ばれます。理由が渡されます。',
    zh: '无法播放时调用，并传入原因。',
  },
  "For streams the browser cannot play itself, as HLS or DASH: asked only then, it feeds the video with the app's own library.":
    {
      ja: 'HLS や DASH のようにブラウザーだけでは再生できない配信のための関数。そのときだけ呼ばれ、アプリの側のライブラリーで動画を再生します。',
      zh: '用于浏览器自己无法播放的流，例如 HLS 或 DASH：只有那时才调用，用应用自己的库来播放视频。',
    },
  'Starts without sound.': { ja: '音を消して始めます。', zh: '静音开始播放。' },
};
