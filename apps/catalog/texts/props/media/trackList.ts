/** The descriptions of the props in trackList of media. */
export default {
  'The name of the list for screen readers: the title of the album or the playlist.': {
    ja: '読み上げソフト用のリストの名前。アルバムやプレイリストの題名を渡します。',
    zh: '供屏幕阅读器使用的列表名称：专辑或播放列表的标题。',
  },
  'The id of the track that is the one in the player.': {
    ja: 'プレイヤーにある曲の id。',
    zh: '播放器里那首曲子的 id。',
  },
  'Whether that track is playing: its sign moves, and a screen reader hears "Now playing".': {
    ja: 'その曲が再生中かどうか。再生中は印が動き、読み上げソフトには「再生中」と伝わります。',
    zh: '那首曲子是否正在播放：播放时标记会动，屏幕阅读器会读出“正在播放”。',
  },
  'Called when a track is pressed.': {
    ja: '曲が押されたときに呼ばれます。',
    zh: '按下一首曲子时调用。',
  },
  'Small covers in place of the numbers: for a playlist of tracks from many albums.': {
    ja: '番号の代わりに小さなジャケットを出します。いろいろなアルバムの曲が並ぶプレイリスト向けです。',
    zh: '用小封面代替序号：适合由多张专辑的曲子组成的播放列表。',
  },
  'At the end of each row: a menu, a button to like it.': {
    ja: '行ごとの端に置くもの。メニューや、お気に入りにするボタンを置きます。',
    zh: '放在每一行的末端：菜单、收藏按钮。',
  },
  'The tracks are being fetched: `true`, or the text to say. With tracks there, they stay.': {
    ja: '曲を取得している間に渡します。`true` か、伝える文を渡します。すでにある曲は残ります。',
    zh: '正在获取曲目：传 `true` 或要说的文字。已有的曲目会保留。',
  },
  'They could not be fetched: the message for the user.': {
    ja: '取得できなかったときに、使う人へ出す文。',
    zh: '无法获取时给用户看的说明。',
  },
  'With `error`, a button to try again.': {
    ja: '`error` と一緒に渡すと、やり直すボタンが出ます。',
    zh: '与 `error` 一起传入时，显示重试按钮。',
  },
  'Shown when there are no tracks.': {
    ja: '曲が 1 つも無いときに出すもの。',
    zh: '没有曲目时显示的内容。',
  },
};
