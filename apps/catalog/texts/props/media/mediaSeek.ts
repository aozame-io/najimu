/** The descriptions of the props in mediaSeek of media. */
export default {
  'How long it is, in seconds. Until that is known (0), or with no end, the line cannot be moved.':
    {
      ja: '全体の長さ。秒で渡します。長さが分かるまで（0）と、終わりが無いときは、線を動かせません。',
      zh: '总长度，以秒为单位。长度未知（0）或没有结尾时，滑轨不能移动。',
    },
  'Up to which second it is loaded. Drawn on the line.': {
    ja: '何秒まで読み込んだか。線に描きます。',
    zh: '已加载到第几秒，会画在滑轨上。',
  },
  'Called with the time to go to: once when a drag is let go, and for each press of a key. While it is dragged, only the line and the time beside it move.':
    {
      ja: '移る先の時間を受けて呼ばれます。つかんで引いたときは離したときに 1 回、キーでは押すごとに呼ばれます。引いている間は、線と横の時間だけが動きます。',
      zh: '调用时传入要跳到的时间：拖动时在松开时调用一次，按键时每按一次调用一次。拖动途中只有滑轨和旁边的时间在动。',
    },
  'Its name for screen readers. Left out, `Seek` in the language of the app.': {
    ja: '読み上げソフト用の名前。省くと、アプリの言語の「再生位置」になります。',
    zh: '供屏幕阅读器使用的名称。省略时为应用语言中的“播放位置”。',
  },
  'How many seconds an arrow key moves it.': {
    ja: '矢印キーで動く秒数。',
    zh: '方向键每次移动的秒数。',
  },
  'What is written at its right end: how long it is, how much is left (`-1:20`), or no times at all.':
    {
      ja: '右の端に書くもの。全体の長さか、残りの時間（`-1:20`）か、時間を出さないかを選びます。',
      zh: '右端显示的内容：总长度、剩余时间（`-1:20`），或者不显示时间。',
    },
};
