# サンプルアプリ {#sample-apps}

Najimu で作った 7 つの小さなアプリです。見た目は 1 つずつ違います。[サンプルアプリの一覧](https://aozame-io.github.io/najimu/apps/?lang=ja)から開いて、パソコンでもスマートフォンでも操作できます。
出てくる名前、数字、場所はすべて架空のもので、入力した内容はどこにも送られません。

| アプリ                                                                              | 使っているもの | テーマ                             | 試せること                                                         |
| ----------------------------------------------------------------------------------- | -------------- | ---------------------------------- | ------------------------------------------------------------------ |
| [カフェで注文する](https://aozame-io.github.io/najimu/apps/cafe/?lang=ja)           | React          | ラテ: 温かい色と丸い角             | 下から出る詳細、横に並ぶ注文、フォーム                             |
| [工場を見守る](https://aozame-io.github.io/najimu/apps/monitor/?lang=ja)            | React          | コンソール: 詰まった余白と四角い角 | 数字、グラフ、表、警報                                             |
| [ネットショップを見守る](https://aozame-io.github.io/najimu/apps/watch/?lang=ja)    | React          | スレート: 落ち着いた青灰色         | 並べ替えられるダッシュボード、期間の選択、ログ、トレース、アラート |
| [旅の計画を立てる](https://aozame-io.github.io/najimu/apps/trip/?lang=ja)           | Preact         | 海: 明るい色と 2 色のアイコン      | スマートフォンで下に並ぶページ、並べ替えられる持ち物、予算         |
| [夜に音楽を聴く](https://aozame-io.github.io/najimu/apps/radio/?lang=ja)            | Preact         | ネオン: 夜の色                     | 下に残るプレーヤー、ジャケット、おやすみタイマー                   |
| [子ども向けのクイズ](https://aozame-io.github.io/najimu/apps/quiz/?lang=ja)         | React          | ポップ: 大きく太い字               | 1 問ずつ進む画面、大きな選択肢                                     |
| [図書館の催し](https://aozame-io.github.io/najimu/apps/library/ja/paper-light.html) | hono/jsx       | 紙: 明朝体と細い線                 | JavaScript を使わないダイアログとフォーム                          |

コードは [`apps/samples/`](../../apps/samples) にあります。React のアプリと Preact のアプリで違うのは、読み込むもの（`@najimu/ui/react` か `@najimu/ui/preact`）とフックだけで、
部品は同じです。hono/jsx のアプリは HTML と CSS だけでできています。見た目を変えるときは、別の見た目で描いておいたページをリンクで開きます。

## 見た目を変える {#change-the-look}

どのアプリでも、上の「見た目を変える」を押すと設定が開きます。7 つのテーマ、ライトとダーク、メインの色、角の丸さ、ボタンの高さ、字の大きさ、余白、アイコン、言語を選べます。
変更はすぐアプリに反映され、選んだ内容はページの URL に残るので、そのまま人に送れます。例: [ラジオのテーマにしたカフェ](https://aozame-io.github.io/najimu/apps/cafe/?look=neon&radius=4&lang=ja)

## 自分のアプリで使う {#use-a-look-in-your-app}

設定の下のほうに、今の見た目のコードが出ます。コピーして使ってください。`UiProvider` に渡す `tokens` で、色、角、余白、影、書体、字の大きさ、
ボタンや入力欄の高さ、アイコンが入っています。

どのテーマも、部品に向けた CSS は書いていません。トークンの説明は[テーマ](./theming.md)にあります。

<!-- translated from: da9c8faf284b -->
