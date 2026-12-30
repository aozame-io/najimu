/** The descriptions of the props in recording of ui. */
export default {
  'The recording as a file.': { ja: '録音したファイル。', zh: '录音文件。' },
  'The type the browser wrote, which differs: `audio/webm;codecs=opus`, `audio/mp4` on an iPhone.':
    {
      ja: 'ブラウザーが書き出した種類。`audio/webm;codecs=opus` や、iPhone の `audio/mp4` など、ブラウザーで違います。',
      zh: '浏览器写出的类型，各有不同：`audio/webm;codecs=opus`，iPhone 上为 `audio/mp4`。',
    },
  'For the name of a file: `webm`, `m4a`, `ogg`.': {
    ja: 'ファイル名に付ける拡張子。`webm`、`m4a`、`ogg`。',
    zh: '用于文件名的扩展名：`webm`、`m4a`、`ogg`。',
  },
  'In seconds, as measured here: the file of some browsers does not say how long it is.': {
    ja: 'ここで測った長さ（秒）。長さを書かないブラウザーがあるためです。',
    zh: '在此测得的时长（秒）：有些浏览器的文件不包含时长。',
  },
  'How loud it was over time, each from 0 to 1: for a `Waveform`.': {
    ja: '時間ごとの音の大きさ。それぞれ 0 から 1。`Waveform` に渡します。',
    zh: '随时间变化的音量，各为 0 到 1：用于 `Waveform`。',
  },
  'Told how loud it is, 20 times a second, and how long it has been going, in seconds.': {
    ja: '1 秒に 20 回、音の大きさと、始めてからの秒数を渡します。',
    zh: '每秒 20 次传入音量以及已进行的秒数。',
  },
  'Told when the browser ends it: the microphone is unplugged, the phone takes it for a call.': {
    ja: 'ブラウザーが録音を終えたときに知らせます。マイクが抜けたときや、電話がかかってきたときです。',
    zh: '浏览器结束录音时调用：麦克风被拔出，或手机来电占用。',
  },
  'The sound as it comes in, for an app that sends it on while it is recorded.': {
    ja: '入ってくる音そのもの。録りながら送るアプリで使います。',
    zh: '实时传入的声音，供边录边发送的应用使用。',
  },
  'Ends it, and gives what was recorded.': {
    ja: '録音を終え、録った物を返します。',
    zh: '结束录音，并返回录下的内容。',
  },
  'Ends it, and throws away what was recorded.': {
    ja: '録音を終え、録った物を捨てます。',
    zh: '结束录音，并丢弃录下的内容。',
  },
};
