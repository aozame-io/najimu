## components-rowbutton

全体を押せる行です。幅は置いた場所いっぱいになります。

- `current` はいま表示しているもの、`pressed` はオンのままのもの。どちらも読み上げで伝わる
- 長い題名は次の行に続く。`truncate` を付けると「…」で終わる
- `actions` は、行の終わりに置く別のボタン
- `onPointerDown` など `<button>` の属性は、中のボタンに渡る
- たくさん並べるなら `List` の中に置く。ページへ移る行は `NavList`

## components-rowbutton--in-a-list

2 行目と、行の終わりの別のボタン。行を押すと、そこへ移ります。

## components-rowbutton--truncated

長い題名は「…」で終わり、全体はツールチップに出ます。

## components-rowbutton--pressed

もう一度押すまで、それぞれオンのままです。

## components-rowbutton--small

狭いパネルのとき。指で使う画面では、マウスのときより行が高くなります。
