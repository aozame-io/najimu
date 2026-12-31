## components-pagination

長い一覧の、ほかのページへの行き先です。

- 中身はリンク。`href` に住所を書くので、新しいタブでも開け、JavaScript が無くても動く
- ページを読み直さずに替えるときは `onChange` も渡す。中身が替わったら、一覧の見出しへフォーカスを移す

## components-pagination--without-addresses

ページが住所に入らない一覧のためのもの。`href` を省くと、ページはボタンになります。
