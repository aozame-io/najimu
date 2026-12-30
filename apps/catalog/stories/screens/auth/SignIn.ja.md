## examples-sign-in-sign-in

コピーして使う画面の見本です。Najimu の部品だけで組んであり、CSS は書いていません。実際のログインの処理はしません。
元のコードは `apps/catalog/stories/screens/auth/` にあります。

- `autoComplete` は `username` と `current-password` なので、パスワード管理ソフトが両方を入力できる。貼り付けも止めない（WCAG 3.3.8）
- メールアドレスが違うときも、パスワードが違うときも、同じ文を出す。誰がアカウントを持っているかは、この文からは分からない
- 送信中は欄を読めるが変えられない。ボタンは回る
- 外部サービスの絵はアプリが渡す。Najimu には 1 つも入っていない

## examples-sign-in-sign-in--other-ways

フォームの下に、外部サービスとパスキーを並べます。

## examples-sign-in-sign-in--mistakes

入力していない欄はそれぞれの欄の下で伝えます。フォーカスはその最初の欄に移ります。

## examples-sign-in-sign-in--sign-in-failed

サーバーが断ったときです。2 つのどちらが違ったのかは伝えません。

## examples-sign-in-sign-in--too-many-tries

何度も間違えたあとです。どれだけ待つかを伝え、待たずに済む方法も示します。

## examples-sign-in-sign-in--try-it

全部の画面をつなげたものです。サーバーは作りものです。`aoi@example.com` とパスワード `correct horse` でログインし、
コード `123456` を入力してください。
