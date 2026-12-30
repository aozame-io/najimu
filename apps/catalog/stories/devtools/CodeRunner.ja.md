## components-coderunner

文字列の JavaScript をアプリから切り離して実行し、ページ、コンソール、返した値、エラーを表示する部品です。使う人が書いたコードや、AI が答えたコードに使えます。

- コードは、アプリのページ、Cookie、保存したデータに触れられない
- `allow` で許さないかぎり、リクエストを送る、ダイアログを出す、タブを開く、ファイルを保存することはできない
- ふだんは Worker で動く。無限ループもいつでも終了できる
- `html` を渡すと専用のページで動き、そのページが表示される
- ボタンが押されるまで待つ。`auto` を付けると自動で実行する

## components-coderunner--default

コンソールと、コードが `return` で返した値。

## components-coderunner--endless-loop

`timeout` を過ぎたコードは終了する。Worker の中なら、終わらないループでも終了できる。

## components-coderunner--playground

`auto` を付けると、コードは表示されたときに動き、変わったあとにも少し待ってから動く。

## components-coderunner--throws

エラーには、コードの何行目で起きたかが出る。

## components-coderunner--with-page

`html` を渡すと、コードは専用のページで動き、終わったあともページは動き続ける。`theme` を付けると、その場所の色と大きさが `--najimu-*` のプロパティとしてページに渡る。
