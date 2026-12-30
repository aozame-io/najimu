## components-without-a-framework

`@najimu/ui/dom` には、小さな部品が、要素を返す関数として入っています。同じ名前の部品と見た目がそろい、フレームワークは要りません。

- 先に props、続けて中身を渡す（`button({ tone: 'primary' }, 'Save')`）
- 関数は 1 度だけ描く。値が変わったら、要素を変えるか置き換える
- React、Preact、hono/jsx のアプリでは、部品を使う

## components-without-a-framework--any-color

`format: 'css'` を付けると、CSS の色なら何でも受け取り、書いたままの文字を残します。

## components-without-a-framework--narrow-color

場所が狭いときは、次の行に折り返す前に、色の文字の欄が短くなります。

## components-without-a-framework--settings

設定の表です。区切りの行が下に続く行の名前になり、幅が足りないとセルが縦に積まれます。
