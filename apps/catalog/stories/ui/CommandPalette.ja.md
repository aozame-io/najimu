## components-commandpalette

アプリでできることを、名前で探して動かします。

- 開くのは `<Button opens={id}>`。ショートカット（⌘K など）では、アプリが `open` を持つ
- ここにしか無い操作を作らない。メニューやボタンでもできることを、早くするためのもの
- `keywords` に、使う人が打ちそうなほかの言い方を入れる

## components-commandpalette--open

開いたままの見本。

## components-commandpalette--found-elsewhere

`onSearch` を渡すと、コマンドをサーバーなどアプリの側で探します。
