## examples-file-storage

部品だけで作った、ファイルの保管場所の画面です。フォルダ、アップロード、プレビュー、共有、ゴミ箱があります。`stories/files/` のファイルをコピーし、サーバーへのリクエストは `useStorage.ts` に書きます。この見本は何も送りません。

## examples-file-storage--open-folder

フォルダを開き、上のリンクで戻ります。

## examples-file-storage--chosen

選んだものにできることが、リストの上のバーに出ます。

## examples-file-storage--uploading

送っている途中のファイルもすぐにリストに出ます。

## examples-file-storage--downloading

ダウンロードは、別のフォルダに移っても下に出たままです。途中のものは 1 つずつやめられます。

## examples-file-storage--table-preview

テキストで保存された表を、CSV のビューアーで開いたところです。矢印キーではファイルではなく、表のセルを移ります。

## examples-file-storage--no-preview

アプリが見せられないファイルでは、種類の印とダウンロードのボタンが出ます。

## examples-file-storage--move

ドラッグしなくても、メニューかバーから移動できます。
