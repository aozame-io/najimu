## components-sidebar

アプリのページの一覧と、その周りに残るものです。上に名前、その下に検索、一番下にアカウントを置けます。スクロールするのはページの一覧だけです。

- 中に `NavList` を置き、`AppLayout` の `nav` に渡す。自分で作った枠の中では、置いた場所と同じ高さになる
- `search` で、題、`keywords`、上の階層の名前が合うページだけが残る。空にすると、一覧は元の位置に戻る。`searchKey` は検索欄に移るキー
- `NavList` に `collapsible` を付けると、見出しとフォルダを開閉できる。矢印キーの上下で動き、左右で開閉する
- 開いているページまでの道は自動で開き、一覧もそこまでスクロールする
- アイコンだけに畳むと（`navCollapsible="rail"`）、ページだけが残る

## components-sidebar--edge-with-keys

端をキーで動かします。矢印キーで幅を変え、Home でしまい、矢印キーでまた出します。

## components-sidebar--in-an-app

`AppLayout` の中では、横の場所をいっぱいに使います。端をドラッグすると幅が変わり、窓の端まで寄せるとしまえます。窓の端から引くとまた出ます。
パソコンでは、窓を狭くしても横に残ります。

## components-sidebar--keys

矢印キーで行を移ります。左右のキーで開閉し、中に入ったり外に出たりします。

## components-sidebar--nothing-found

言葉に合うページがないとき。Escape で検索欄が空になります。

## components-sidebar--searching

見つかったページは、フォルダが閉じていても、入っているフォルダと一緒に出ます。
