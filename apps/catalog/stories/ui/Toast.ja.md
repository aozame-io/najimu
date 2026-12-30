## components-toast

終わったことを、少しの間だけ知らせます。`Toasts` でアプリを囲むと、中のどこからでも `useToast()` で出せます。
一覧を自分で持つときは、`NoticeArea` の中に `Toast` を並べます。

- ポインターやフォーカスが乗っている間は、時間が止まる
- `actions` があるものと `danger` は、閉じるまで消えない。読み終える前や、ボタンに着く前に消えると困るから
- 見逃すと困ることは、画面にも残す

## components-toast--from-anywhere

どこからでも出す。`Toasts` はアプリに 1 つだけ置きます。

## components-toast--in-steps

`id` があると、次の言葉が同じ場所に出ます。`busy` の間は、それまで消えません。
