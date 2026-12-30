/** The descriptions of the props in recorder of media. */
export default {
  'What is recorded, for screen readers: `Voice message`.': {
    ja: '何を録音するか。読み上げソフト用です。例: `Voice message`',
    zh: '录的是什么，供屏幕阅读器使用：`Voice message`。',
  },
  'Told what was recorded, when it is stopped. Nothing is sent: upload the `blob` where you want.':
    {
      ja: '止めたときに、録音したものが渡されます。部品はどこにも送りません。`blob` はアプリで好きな所に送ります。',
      zh: '停止时收到录下的内容。组件不会发送任何东西：请由应用把 `blob` 上传到需要的地方。',
    },
  'Told when the recording is deleted, or recorded again.': {
    ja: '録音を消したときと、録音し直したときに呼ばれます。',
    zh: '录音被删除或重录时调用。',
  },
  'Told why the microphone gave nothing. The words are shown here already.': {
    ja: 'マイクが使えなかった理由が渡されます。理由の文は、この部品がもう出しています。',
    zh: '收到麦克风无法使用的原因。说明文字已经由这个组件显示。',
  },
  "Other words for the reasons: `{ denied: 'Allow the microphone in Settings > Privacy.' }`.": {
    ja: "理由ごとの別の文。例: `{ denied: 'Allow the microphone in Settings > Privacy.' }`",
    zh: "各个原因的其他文字：`{ denied: 'Allow the microphone in Settings > Privacy.' }`。",
  },
  'The text of the button that starts: `Record`.': {
    ja: '録音を始めるボタンの文字。例: `Record`',
    zh: '开始录音的按钮的文字：`Record`。',
  },
  'What it shows, for screen readers: `Recording, 0:12`.': {
    ja: '何を見せているか。読み上げソフト用です。例: `Recording, 0:12`',
    zh: '显示的是什么，供屏幕阅读器使用：`Recording, 0:12`。',
  },
  'How loud it is over time, each from 0 to 1.': {
    ja: '時間の順に並べた音の大きさ。それぞれ 0 から 1 です。',
    zh: '按时间排列的音量，每个值从 0 到 1。',
  },
  'How many bars there are. More levels are put together, the loudest of each part.': {
    ja: '棒の数。音の大きさのほうが多いときはまとめ、まとめた中で一番大きい値を使います。',
    zh: '竖条的数量。音量值更多时会合并，取每一段中最大的值。',
  },
  'How much of it has been played, from 0 to 1: the bars up to there are in the accent color.': {
    ja: 'どこまで再生したか。0 から 1 です。そこまでの棒がアクセントの色になります。',
    zh: '已经播放了多少，从 0 到 1：到那里为止的竖条使用强调色。',
  },
  'While it records: the newest level is at the end, and the bars before it are empty at first.': {
    ja: '録音している間に使います。一番新しい音が最後に来て、始めのうちはその前の棒が空です。',
    zh: '录音期间使用：最新的音量在末尾，一开始它前面的竖条是空的。',
  },
};
