## components-text

- `Link`: 文や一覧の中のリンク。ボタンのように見せるなら `ButtonLink`
- `Disclosure`: 読みたい人だけが開く詳しい話。無いと困ることは入れない
- `Highlight`: 文の中の、検索した言葉に印を付ける
- `RelativeTime`: ある時刻を、今からどれだけ離れているかで書く。言葉はその言語のもの。指すと正確な日時が出る

## components-text--found

大文字と小文字は区別しません。いくつかの言葉に一度に印を付けられます。

## components-text--opened-by-the-app

`open` でアプリからも開けます。`onOpenChange` が呼ばれるのは、読む人が開け閉めしたときだけです。

## components-text--times

ここでは `now` から数えているので、いつ見ても同じです。`now` が無いときはブラウザーの時計から数え、時間が経つと言葉も変わります。
