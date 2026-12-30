## examples-sign-in-two-step-verification

ログインの 2 つ目の確認です。アカウントが持てる方法を全部並べます。認証アプリのコード、SMS やメールのコード、
パスキーやセキュリティキー、予備のコードです。

- コードは `autoComplete="one-time-code"` の付いた 1 つの欄。スマートフォンがメッセージのコードを出し、貼り付けもできる。覚えることも、写して打つことも要らない（WCAG 3.3.8）
- どの画面にも別の方法へ進む道があり、その先にアカウントを取り戻す道がある
- 「この端末では求めない」は、利用者が入れるまで外れている
- QR コードと予備のコードで 2 段階認証を有効にするのは、設定の画面

## examples-sign-in-two-step-verification--default

認証アプリのコードです。

## examples-sign-in-two-step-verification--text-message

SMS で送ったときです。送り先は番号の大部分を隠して示し、もう一度送るボタンを付けます。

## examples-sign-in-two-step-verification--wrong-code

コードが違うか、古かったときです。欄は空に戻り、フォーカスがあります。

## examples-sign-in-two-step-verification--passkey-failed

ブラウザーのウィンドウを閉じたときと、キーがこのアカウントのものではないときです。

## examples-sign-in-two-step-verification--choose-a-way

このアカウントが設定した方法だけを出します。
