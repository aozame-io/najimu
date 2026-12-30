## components-nowplaying

音楽プレイヤーの大きな画面です。バーから開きます。

- 何も再生していない間は、ジャケットが少し小さくなる
- `lyrics` は歌詞を表示する。歌っている行が明るくなって中央に来る。行を押すとその時間へ移る。`parseLyrics` は `.lrc` ファイルの文字を読む
- `backdrop` は後ろに敷く暗い色。`useCoverBackdrop` はジャケットから、文字が読める暗さの色を作る。色を渡すと、明るいアプリの中でも画面はダークテーマになる
- 次に再生する曲が並び、押すとその曲が始まる
- `usePlayer` は再生中の曲を端末にも伝える。ロック画面やヘッドセットのボタンで、再生、一時停止、曲の切り替えができる
- `AlbumCard` はアルバム、プレイリスト、アーティストのカード。再生のボタンが付く

## components-nowplaying--album-cards

`AlbumCard` をグリッドに並べた例です。アルバム、再生中のアルバム、アーティスト向けの丸い形があります。

## components-nowplaying--lyrics-alone

`Lyrics` だけを、高さを決めた枠に置いた例です。行を押すと、その行が歌っている行になります。

## components-nowplaying--only-the-player

歌詞も次に再生する曲のリストも無いときは 1 列になります。

## components-nowplaying--plain

背景の色を渡さないときは、アプリの色になります。
