## examples-change-the-look

見た目は 2 つの所で変えられます。どちらも CSS の変数だけで効くので、変えても部品は描き直しません。

- アプリ全体は `UiProvider` の `tokens`。色・角の丸み・文字と部品の大きさ・フォント。ライトとダークで別の色にできる
- 部品 1 つは `size` と `accent`。色の上の文字は読めるほうの黒か白になる

## examples-change-the-look--light-accent

明るい色では、上の文字が黒になります。

## examples-change-the-look--own-parts

1 種類の部品だけの色です。面の上に重なるものと、ボタンの枠を変えています。文字の行も高くしています。
