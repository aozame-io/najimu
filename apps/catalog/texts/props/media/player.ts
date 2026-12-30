/** The descriptions of the props in player of media. */
export default {
  'What the player is doing, as `useMedia` tells it.': {
    ja: 'プレーヤーの今の様子。`useMedia` と同じです。',
    zh: '播放器当前的状态，与 `useMedia` 相同。',
  },
  'What starts, stops and moves it, as in `useMedia`.': {
    ja: '再生、停止、移動のための関数。`useMedia` と同じです。',
    zh: '用来播放、停止和跳转的函数，与 `useMedia` 相同。',
  },
  'Whether the tracks play in a random order.': {
    ja: '曲を順不同で流しているか。',
    zh: '是否随机播放。',
  },
  'Begins with the tracks in a random order.': {
    ja: 'はじめから曲を順不同で流します。',
    zh: '一开始就随机播放。',
  },
  'Plays the next track.': { ja: '次の曲を流します。', zh: '播放下一首。' },
  'Turns the random order on or off.': {
    ja: '順不同の再生を入れたり切ったりします。',
    zh: '打开或关闭随机播放。',
  },
  'Changes what is repeated: nothing, all tracks, or this one.': {
    ja: '何をくり返すかを変えます。なし、全曲、この曲のどれかです。',
    zh: '更改重复的内容：不重复、全部曲目或这一首。',
  },
  'The tracks, in the order of the list.': {
    ja: '一覧の順に並んだ曲。',
    zh: '按列表顺序排列的曲目。',
  },
  'The id of the track that is ready when the page opens. Nothing plays until the user asks.': {
    ja: 'ページを開いたときに用意しておく曲の id。利用者が押すまで流れません。',
    zh: '页面打开时准备好的曲目 id。用户操作之前不会播放。',
  },
  'Called when another track is chosen or begins, to keep it for the next visit.': {
    ja: '別の曲を選ぶか、次の曲が始まると呼びます。次に来たときのために保存できます。',
    zh: '选择或开始另一首曲目时调用，可保存以供下次访问。',
  },
  'Whether the lock screen and the buttons of a headset are told what plays, and may play, pause and change the track. Left out, they are.':
    {
      ja: 'ロック画面とヘッドセットのボタンに今の曲を伝え、再生、一時停止、曲の切り替えをできるようにするか。省くと伝えます。',
      zh: '是否向锁屏和耳机按钮告知当前曲目，并允许播放、暂停和切换。省略时启用。',
    },
  'In a test, a fixed order for shuffle.': {
    ja: '試験で、シャッフルの順番を決めておくための関数。',
    zh: '用于测试，固定随机播放的顺序。',
  },
  'All tracks, in the order of the list.': {
    ja: '全部の曲。一覧の順です。',
    zh: '所有曲目，按列表顺序。',
  },
  'The one that is playing, or was chosen to.': {
    ja: '流れている曲、または選んである曲。',
    zh: '正在播放或已选择的曲目。',
  },
  'What plays after it, in order.': {
    ja: 'この後に流れる曲。順番に並びます。',
    zh: '之后要播放的曲目，按顺序排列。',
  },
  'Whether the button for the next track leads anywhere.': {
    ja: '次の曲があるか。',
    zh: '是否有下一首可播放。',
  },
  'Plays a track from its start.': { ja: '曲を最初から流します。', zh: '从头播放某首曲目。' },
  'Back to the start of the track. In its first seconds, to the track before it.': {
    ja: '曲の最初に戻ります。始まって数秒の間なら、前の曲に戻ります。',
    zh: '回到曲目开头。在最初几秒内则回到上一首。',
  },
  'Puts a track right after the one that is playing.': {
    ja: '今の曲のすぐ後に、曲を入れます。',
    zh: '把曲目插到当前曲目之后。',
  },
};
