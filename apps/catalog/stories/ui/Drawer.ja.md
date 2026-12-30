## components-drawer

`Dialog` の仲間です。開くのは `<Button opens={id}>`。

- `Drawer`: 窓の端から出る。小さい画面の行き先や、選んだ行のくわしい中身に使う
- `ConfirmDialog`: 取り消せないことの前に聞く。題に何のことか、ボタンに何をするかを書く（「OK」にしない）。取り消せることなら、聞かずにして、`Toast` に「元に戻す」を置くほうがよい

## components-drawer--bottom

下から出るシート。スマホのアプリでよく見る形です。高さは中身に合わせます。つまみを下に引くと閉じ、閉じるボタンと Escape でも閉じます。

## components-drawer--confirm-open

開いたままの見本。

## components-drawer--open

開いたままの見本。色やはみ出しを、自動の検査でも見る。

## components-drawer--busy

`busy` を渡すと、返事が届くまでダイアログは開いたままです。その間は中のものを何も押せません。うまくいくと、自分で閉じます。

## components-drawer--failure

うまくいかなかったときは、`error` を出して開いたままになります。同じボタンでやり直せます。
