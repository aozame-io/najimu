## components-memberlist

組織の人の一覧です。それぞれの役割と、ほかの操作のメニューが付きます。

- 表ではなく行で作ってある。スマートフォンでは、役割とメニューが名前の下に来る
- `keepOne` は、必ず誰かが持つ役割。最後のオーナーはその役割のままで、理由が行に出る
- `search` は一覧の中から探す。何千人もいるなら、`onSearch` と `onLoadMore` でサーバーに任せる

## components-memberlist--read-only

`onRole` と `actions` を渡さない形。見るだけの人のためのもの。
