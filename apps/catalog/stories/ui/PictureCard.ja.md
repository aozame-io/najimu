## components-picturecard

上に絵、下に名前があり、全体を押せるカードです。ひな形、スライド、テーマなどに使います。

- `current` はいま表示しているもの、`pressed` は選んだもの。どちらも線が太くなる
- 絵は目で見る人のためだけのもの。何の絵かは言葉でも書く
- `onPointerDown` や `onKeyDown` など `<button>` の属性を渡せる。ドラッグするときに使う
- 幅は置いた場所いっぱい。`Grid` の中に並べる
- 160px くらいまでの狭い場所では `size="s"`
- フォームで 1 つ選ぶなら `ChoiceCard`

## components-picturecard--current

押すと、そこへ移ります。

## components-picturecard--small

狭いパネルの中。名前が多く入ります。

## components-picturecard--pressed

選んだものは、押したままになります。
