## examples-account-emails

アカウントが送るメールです。メールアドレスの確認、ログイン、アカウントの変更の知らせがあります。どのメールにも件名、メールの一覧に出る一文、
HTML 形式、テキスト形式があり、1 つの中身から書き出します。英語、日本語、中国語があります。

- `@najimu/ui` の部品ではなく、コピーして使う見本（`stories/emails/`）です。メールソフトは CSS 変数を読まないので、トークンを値に直して
  要素ごとの `style` に書いてあります
- HTML は表とインラインのスタイルで組み、画像、スクリプト、Web フォントは使いません。暗い色は `prefers-color-scheme` に従うメールソフトで使われます
- 差し込む値（名前、メールアドレス、リンク）は、先に無害にします。`https` で自分のホストを指すリンクでなければ、メールは作られません
- どのメールにも、何が起きたか、することを 1 つ、それがいつまで使えるか、心当たりがないときにすることを書いてあります

メールを送るコードは入っていません。このページはメールを枠の中に表示するだけで、メールソフトではありません。

## examples-account-emails--confirm-address

登録のあと、1 日以内に 1 回だけ押すリンクです。

## examples-account-emails--verification-code

入力するコードです。コードをだれにも教えないことと、ログインしようとしていないときにすることを書いてあります。件名はロックしたスマホの画面にも出るので、コードは件名に入れていません。

## examples-account-emails--reset-password

そのメールアドレスにアカウントがあるときだけ送ります。再設定を頼む画面は、アカウントがあってもなくても同じ文を出します。

## examples-account-emails--password-changed

変わったあとに送ります。アカウントを取り戻す方法も書いてあります。

## examples-account-emails--new-sign-in

日時、端末、おおよその場所を知らせます。

## examples-account-emails--invitation

招待した人とチームの名前はほかの人が決めたものなので、長さを限った文字として表示し、ボタンには入れません。

## examples-account-emails--confirm-new-address

新しい宛先に送ります。確認するまで、アカウントのメールアドレスは前のままです。

## examples-account-emails--address-changing

前の宛先に送ります。変更を止めるリンクは、変更のあとでも使えます。前のメールアドレスはもう別の人のものかもしれないので、新しいメールアドレスは一部だけ見せます。

## examples-account-emails--deletion-planned

削除する日と、それまでに取り消す方法を知らせます。

## examples-account-emails--payment-failed

カード番号をメールで尋ねないことを書いてあります。

## examples-account-emails--receipt

支払った内容を並べます。請求書に法律で要る項目は国によって違うので、ここには入っていません。
