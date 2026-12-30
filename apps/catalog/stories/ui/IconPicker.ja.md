## components-iconpicker

`@najimu/icons` のアイコンを名前で検索して選び、スタイルと色も決められます。利用者がアプリで作るフォルダ、ラベル、プロジェクトなどに使います。

- `onChange` は 1 つの値 `{ name, iconStyle, color }` を渡す。ただの文字なのでそのまま保存でき、`PickedIcon` で描く
- はじめから入っている色は、明るい背景でも暗い背景でも見分けられる。自分の色は `colors` で渡し、ほかの色を作るボタンは `onlyColors` で外す
- `icons` と `iconStyles` で、選べるものを絞る
- 名前と検索語は英語、日本語、中国語の 3 つ。絵と一緒に、ピッカーが初めて表示されるときに読み込む。ピッカーのないアプリは読み込まない
- `IconPickerButton` は選んだアイコンを見せるボタンで、押すとすぐ横にピッカーを開く

## components-iconpicker--beside-a-name

フォルダの名前の横に置いた例です。ボタンは選んだアイコンを見せ、別のアイコンを押すとピッカーが閉じます。

## components-iconpicker--drawn-again

選んで保存したアイコンを、`PickedIcon` がその値から描く例です。大きさは文字に合います。

## components-iconpicker--chosen

アイコンがもう選んであるときの例です。ピッカーはそのアイコンがある場所を開き、選ばれているスタイルと色で表示します。

## components-iconpicker--few-to-choose-from

アイコンをいくつかに絞り、スタイルを 2 つ、色をブランドの色だけにした例です。

## components-iconpicker--japanese

日本語の例です。言語はプロバイダーの言語で決まり、名前、種類、検索が日本語になります。
