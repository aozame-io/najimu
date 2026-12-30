/** The descriptions of the props in carousel of media. */
export default {
  'What the slides are, for screen readers: `New products`.': {
    ja: '何のスライドか。読み上げソフト用です。例: `New products`',
    zh: '这些幻灯片是什么，供屏幕阅读器使用：`New products`。',
  },
  'One for each stop: a picture, a card. Each needs a `key`.': {
    ja: '止まる場所ごとに 1 つ。画像やカードを渡します。それぞれに `key` が要ります。',
    zh: '每个停靠位置一个：图片、卡片。每个都需要 `key`。',
  },
  'How many show side by side. In a narrow place, give fewer.': {
    ja: '横に並べて見せる数。狭い場所では少なくします。',
    zh: '并排显示的数量。在窄的地方请给更少。',
  },
  'Told the slide that shows, counted from 0, however it got there: a finger, the keys, a button.':
    {
      ja: '見えているスライドの番号が渡されます。0 から数えます。指、キー、ボタンのどれで動いたときも呼ばれます。',
      zh: '收到当前显示的幻灯片的序号，从 0 开始计数。无论是用手指、按键还是按钮移动的，都会调用。',
    },
  'Goes on by itself after this many seconds, and starts over after the last. A button stops it, and it waits while the pointer or the focus is in it. Not for people who asked for less motion.':
    {
      ja: 'この秒数ごとに自動で次へ進み、最後の次は最初に戻ります。ボタンで止められ、ポインターかフォーカスが中にある間は待ちます。動きを減らす設定にしている人には始めません。',
      zh: '每隔这么多秒自动前进一张，最后一张之后回到开头。有按钮可以停止；指针或焦点在其中时会等待。对要求减少动效的人不会自动开始。',
    },
  'No row of dots below.': { ja: '下の点の列を出しません。', zh: '不显示下方的一排圆点。' },
};
