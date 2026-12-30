/** The descriptions of the props in media of media. */
export default {
  'Where it is, in seconds.': { ja: '今の再生位置。秒で渡します。', zh: '当前位置，以秒为单位。' },
  'From 0 to 1.': { ja: '0 から 1 の値。', zh: '0 到 1 的值。' },
  'Whether the sound is off.': { ja: '音を消しているか。', zh: '是否已关闭声音。' },
  'It has played to the end.': { ja: '最後まで再生しました。', zh: '已播放到结尾。' },
  'Why it cannot be played.': { ja: '再生できない理由。', zh: '无法播放的原因。' },
  'Stops it where it is.': { ja: 'その場で止めます。', zh: '在当前位置暂停。' },
  'Plays it when it is stopped, and stops it when it plays.': {
    ja: '止まっていれば再生し、再生中なら止めます。',
    zh: '停止时播放，播放时暂停。',
  },
  'Turns the sound off, or on again.': {
    ja: '音を消したり、戻したりします。',
    zh: '关闭声音，或重新打开。',
  },
  'It was asked to play and has not ended. It may still be `waiting` for data.': {
    ja: '再生を頼まれて、まだ終わっていません。データを待っている（`waiting`）こともあります。',
    zh: '已请求播放且尚未结束。可能仍在等待数据（`waiting`）。',
  },
  'How long it is, in seconds: 0 until that is known, `Infinity` for a broadcast with no end.': {
    ja: '長さ（秒）。わかるまでは 0、終わりの無い放送では `Infinity` です。',
    zh: '时长（秒）：未知时为 0，没有终点的直播为 `Infinity`。',
  },
  'Up to which second it is loaded, from where it is now.': {
    ja: '今の位置から続けて、何秒の所まで読み込んだか。',
    zh: '从当前位置起已加载到第几秒。',
  },
  '1 is the normal speed.': { ja: '1 が普通の速さです。', zh: '1 为正常速度。' },
  'Playing was asked for, and there is not yet enough data to go on.': {
    ja: '再生を頼まれたけれど、続けるためのデータが足りません。',
    zh: '已请求播放，但数据还不足以继续。',
  },
  'There is nothing to go on with yet, and data is on its way: it opens the file, moves to a time that is not loaded, or is `waiting`. Never for a file that is not read before it plays (`preload="none"`).':
    {
      ja: '続ける物がまだ無く、データが届くところ。ファイルを開いている、読んでいない時へ移っている、または `waiting` です。再生するまで読まないファイル（`preload="none"`）では true になりません。',
      zh: '还没有可继续的内容，数据正在到来：正在打开文件、移到未加载的时间，或处于 `waiting`。播放前不读取的文件（`preload="none"`）不会为 true。',
    },
  'It is moving to another time.': {
    ja: '別の時へ移っているところです。',
    zh: '正在跳转到其他时间。',
  },
  'There is something to show or to hear at this time: the first picture of a video is there.': {
    ja: '今の時に見せる物や聞かせる物があります。動画なら最初の絵が届いています。',
    zh: '当前时间已有可显示或可听的内容：视频的第一帧已就绪。',
  },
  'Where the browser does not let a page start by itself, nothing happens and `playing` stays false.':
    {
      ja: 'ページから自動で始めることをブラウザーが許さないと、何も起きず、`playing` は false のままです。',
      zh: '浏览器不允许页面自动开始时，不会发生任何事，`playing` 保持为 false。',
    },
  'Goes to a time in seconds. What is outside is brought to the nearest end.': {
    ja: '指定した秒へ移ります。範囲の外なら、近い方の端になります。',
    zh: '跳转到指定的秒数。超出范围时取最近的端点。',
  },
  'Goes on, or back, by some seconds: `skip(-10)`.': {
    ja: '指定した秒だけ進めるか戻します。`skip(-10)` など。',
    zh: '前进或后退若干秒：`skip(-10)`。',
  },
  'From 0 to 1. Any volume above 0 also ends being muted.': {
    ja: '0 から 1。0 より大きくすると、ミュートも解けます。',
    zh: '从 0 到 1。大于 0 时也会取消静音。',
  },
  'Any speed above 0.': { ja: '0 より大きい速さ。', zh: '大于 0 的任意速度。' },
  'Reads the file again after an `error`, and goes on from where it was.': {
    ja: '`error` の後にファイルを読み直し、元の所から続けます。',
    zh: '`error` 之后重新读取文件，并从原位置继续。',
  },
};
