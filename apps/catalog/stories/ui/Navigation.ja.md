## components-navigation

ページの行き先と、いまいる場所です。

- いまのページには `aria-current` が付き、色・太さと、読み上げの両方で分かる
- `label` は、ページの中のほかの `nav` と区別できる言葉にする。「ナビゲーション」は要らない（役割として読まれる）
- `SkipLink` は `body` の先頭に置き、`to` に本文の `id` を書く。Tab キーで最初に出てくる

## components-navigation--icon-only

`compact` を付けると、細い場所のためにアイコンだけを見せます。題はアイコンの名前とツールチップになり、下の階層のページは出ません。
アイコンの無い項目は、題の最初の 1 文字を見せます。

## components-navigation--folded

階層が `max` より多いと、途中の階層はボタンにたたまれる。ボタンを押すとたたまれた階層の一覧が出るので、どの階層にも行ける。

## components-navigation--with-counts

`count` でページの横に数が出ます。読み上げで使う言葉は `countLabel` に渡します。

## components-navigation--going-back

手順には `description` と `error` を付けられます。`onSelect` か、それぞれの `href` があると、済んだ手順やエラーのある手順に戻れます。
