## components-nowplaying

音乐播放器的大画面，从播放条打开。

- 没有播放时，封面略微变小
- `lyrics` 显示歌词。正在唱的那一行变亮并停在中间，按某一行会跳到它的时间。`parseLyrics` 读取 `.lrc` 文件的文字
- `backdrop` 是铺在后面的深色。`useCoverBackdrop` 从封面生成一种足够深、文字清晰可读的颜色。传入颜色后，即使在浅色的应用里，画面也使用深色主题
- 列出接下来播放的曲目，按其中一首即可播放
- `usePlayer` 还会把正在播放的内容告诉设备，这样锁屏界面和耳机的按键可以播放、暂停和切换曲目
- `AlbumCard` 是专辑、播放列表或艺人的卡片，带有播放按钮

## components-nowplaying--album-cards

把 `AlbumCard` 排成网格：专辑、正在播放的专辑，以及用于艺人的圆形。

## components-nowplaying--lyrics-alone

单独使用 `Lyrics`，放在自定高度的框里。按一行，它就成为正在唱的那一行。

## components-nowplaying--only-the-player

没有歌词，也没有接下来播放的列表时，只有一列。

## components-nowplaying--plain

不传背景色时，使用应用的颜色。
