## components-applayout

アプリの枠です。`UiProvider` の中に 1 つ置くと、背景・文字・上のバー・横の行き先が付くので、CSS を書かずに始められます。

- 狭い窓（760px まで）では、行き先はボタンで開く `Drawer` に入る。リンクで移動すると閉じる
- 中身は `<main>` に入る。Tab キーを最初に押すと、そこへ飛ぶリンクが出る
- `width` は中身の幅の上限。ログインのように小さいもの 1 つなら、`width="s"` と `center`
- `title`・`actions`・`nav` を書かなければ、バーは出ない
- `aside` は中身の横の終わりの側に置くもう 1 つのサイド。詳細、設定、チャットなど。バーのボタンで閉じたり開いたりでき、`asideLabel` がその名前になる。狭い窓では、同じボタンで開く `Drawer` に入る。`nav` もあるときは、縦向きのタブレットでも中身を読めるように、1056px まで `Drawer` に入る
- スマホ向けには 2 つある。`tabs` に主なページの `BottomNav` を渡すと、狭い窓でだけ下に出る。`back` を渡すと、1 つ上へ戻るリンクがバーの始まりに付く

## components-applayout--aside-narrow

スマートフォンの幅。`aside` は、同じボタンで開く `Drawer` に入ります。

## components-applayout--aside-resizable

`asideResizable` を付けると、端をドラッグして幅を 240px から 640px のあいだで変えられます。キーでは Tab で端に移り、矢印キー、Home、End を押します。
`onAsideWidthChange` が幅を知らせるので、次に開いたときのために保存できます。

## components-applayout--back

別のページの下にあるページ。バーの始まりのリンクで 1 つ上へ戻ります。

## components-applayout--folded

`navCollapsible="rail"` にすると、メニューのボタンで行き先が消えずに、アイコンだけの細い列になります。題はアイコンの名前とツールチップに残るので、
どの項目にも `icon` を付けます。`navResizable` を付けると、`aside` と同じように行き先の端をドラッグして幅を 180px から 480px のあいだで変えられます。

## components-applayout--narrow

スマートフォンの幅。行き先はボタンの中に入ります。

## components-applayout--nav-collapsible

メニューのボタンは広い窓にも出て、行き先をしまえます。`navCollapsible={false}` でこのボタンが無くなります。`remember` を付けると、両側の開閉と幅をブラウザーが覚えます。

## components-applayout--tabs

スマホのアプリの形。主なページは下のバーに並び、ページをスクロールしてもそこに残ります。広い窓には出ません。

## components-applayout--with-aside

`aside` は中身の横の終わりの側に出ます。バーの終わりのボタンで閉じたり開いたりでき、閉じているあいだは空いた場所を中身が使います。
中身をスクロールしても、窓の中に残ります。

## components-applayout--whole-app

2 ページの小さいアプリです。ページの移動（`navigate`）、表の中のメニュー、ダイアログの中のフォーム、トーストを、CSS を書かずに
組み合わせています。キーとポインターでの操作は `e2e/app.spec.ts` が本物のブラウザーで確かめます。
