/** The descriptions of the props in useRecorder of media. */
export default {
  'It stops by itself after so many seconds.': {
    ja: 'この秒数でひとりでに止まります。',
    zh: '到了这个秒数会自动停止。',
  },
  'Another way to record, in place of the microphone of the browser.': {
    ja: 'ブラウザーのマイクの代わりに使う、別の録音のしかた。',
    zh: '代替浏览器麦克风的另一种录音方式。',
  },
  'Told what was recorded when it is stopped. Upload the `blob`, or keep it.': {
    ja: '録音を止めたときに、録った物を渡します。`blob` を送るか保存します。',
    zh: '停止时传入录下的内容。请上传或保存 `blob`。',
  },
  'Told the sound as it comes in, when it starts: to send it on while it is recorded.': {
    ja: '録音が始まったときに、入ってくる音を渡します。録りながら送るために使います。',
    zh: '开始时传入实时声音：用于边录边发送。',
  },
  '`asking`: the browser asks for the microphone.': {
    ja: '`asking` は、ブラウザーがマイクの許可を求めているところです。',
    zh: '`asking`：浏览器正在请求使用麦克风。',
  },
  'How long it has been recording.': {
    ja: '録音を始めてからの長さ（秒）。',
    zh: '已录音的时长（秒）。',
  },
  'How loud the last seconds were, each from 0 to 1, the newest last.': {
    ja: '直前の数秒の音の大きさ。それぞれ 0 から 1 で、最後が最新です。',
    zh: '最近几秒的音量，各为 0 到 1，最新的在最后。',
  },
  'Why there is no recording, until the next start.': {
    ja: '録音できない理由。次に始めるまで残ります。',
    zh: '无法录音的原因，保留到下次开始。',
  },
  'Call it from a press: browsers give the microphone only then.': {
    ja: '押したときの処理から呼びます。ブラウザーはそのときしかマイクを使わせません。',
    zh: '请在按下时调用：浏览器只在那时提供麦克风。',
  },
  'Ends it. `onRecord` is told what was recorded.': {
    ja: '録音を終えます。録った物は `onRecord` に渡します。',
    zh: '结束录音。录下的内容会传给 `onRecord`。',
  },
  'Ends it and throws away what was recorded.': {
    ja: '録音を終え、録った物を捨てます。',
    zh: '结束录音，并丢弃录下的内容。',
  },
};
