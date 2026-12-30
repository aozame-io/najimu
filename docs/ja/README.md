# Najimu ドキュメント

このドキュメントは Web サイトでも読めます: <https://aozame-io.github.io/najimu/ja/>。
[英語](../README.md)と[簡体字中国語](../zh/README.md)でも読めます。

Najimu は React、Preact、hono/jsx で使う部品のセットです。アイコンは `@najimu/icons` にあります。
まずは[Najimu とは](./introduction.md)をどうぞ。

## はじめに

- [Najimu とは](./introduction.md): 何ができるか、しくみ、ほかの物のほうが合う場合
- [インストール](./install.md): パッケージ、`UiProvider`、Tailwind CSS などのリセット、対応するブラウザー
- [ほかのライブラリから来た人へ](./from-another-library.md): `Modal`、`Checkbox`、`variant` などが Najimu で何に当たるか
- [新着情報](./whats-new.md): 版ごとに増えたもの
- [版を上げる](./upgrading.md): 新しい版にするとき、アプリで直すこと

## フレームワークごとの使い方

- [React](./frameworks/react.md): Vite で始めるアプリと、ルーターとのつなぎ方
- [Next.js](./frameworks/nextjs.md): App Router、サーバーコンポーネント、`'use client'`
- [Astro](./frameworks/astro.md): 静的なページとアイランド。React でも Preact でも
- [Preact](./frameworks/preact.md): Vite で始めるアプリと、React との違い
- [Hono](./frameworks/hono.md): hono/jsx でサーバーから出すページ。ブラウザーの JavaScript が無い形と有る形
- [フレームワークなしで使う](./without-a-framework.md): 素の JavaScript で使う、要素を返す関数 `@najimu/ui/dom`

## AI

- [AI に使わせる](./ai.md): `AGENTS.md` に書く文、Markdown で読めるガイド、MCP のサーバー
- [Claude のアーティファクトとビルドしないページ](./artifacts.md): CDN から部品を読む、1 つの HTML ファイル

## ガイド

- [テーマ](./theming.md): ダークモード、色、書体、動き、CSS の変数
- [フォーム](./forms.md): ラベル、ヒント、エラー、入力の検査、値の受け取り、フォームのライブラリ
- [アイコン](./icons.md): `@najimu/icons` の全部のアイコンと、名前、大きさ、スタイル
- [言語と国](./languages.md): 言葉の訳、国ごとの日付と数、右から左への表示
- [アクセシビリティ](./accessibility.md): キーボードと読み上げのために部品がすることと、作る人がすること
- [アプリをテストする](./testing.md): Vitest や Jest を使った jsdom・happy-dom の単体テストと、本物のブラウザーで確かめること
- [スマホとタブレット](./phones.md): 指で押せる大きさ、下から出るシート、下のタブ、行のスワイプ、端末の縁、端末の見分け
- [インストールできる Web アプリ](./installable.md): PWA が伝えること。インストール、新しい版、圏外

## コピーして使う画面

- [サンプルアプリ](./samples.md): 試せる小さいアプリ 7 つと、コピーできるテーマ
- [コピーして使う画面](./screens/index.md): 用意してある画面の一覧
- [ログイン](./screens/sign-in.md): ログインと登録、2 段階認証、パスワードの再設定
- [設定画面](./screens/settings.md): アカウントとチームの設定、設定の行、保存していない変更
- [アカウントのメール](./screens/emails.md): アドレスの確認やパスワードの再設定に送る HTML メール

## 部品の基本

- [部品の一覧](./components/index.md): したいことから引ける、全部の部品
- [ボタン](./components/buttons.md): ボタン、ボタンの形のリンク、アイコンだけのボタン、オンとオフ、クリップボードへのコピー
- [レイアウト](./components/layout.md): ヘッダーと横のメニューのあるアプリの枠、並べる、段組み、カード、分割した画面、見出し
- [ナビゲーション](./components/navigation.md): リンクとルーター、サイドバー、パンくず、ページ送り、手順、タブ、アコーディオン
- [メニュー、ダイアログ、ポップオーバー](./components/overlays.md): ドロップダウン、モーダル、確認、ドロワーとシート、吹き出し、ツールチップ、右クリック、コマンドパレット
- [知らせる](./components/feedback.md): お知らせ、トースト、読み込み中、スケルトン、進み具合、バッジ、空の状態、エラー、ダウンロード
- [ツールバー](./components/toolbars.md): エディターやプレビューの上に置く、小さい道具のバー
- [パネルと記録](./components/panels.md): 作業の横に置くパネルと、できごとの記録
- [画面の上のガイド](./components/guides.md): 画面の上の使い方ツアーとヒント。コードを書かずに作る方法も

## 入力と選択

- [文字と数](./components/text-fields.md): 文字、パスワード、数、確認コード、検索、その場で直す文字、アップロードするファイル
- [選ぶ](./components/choosing.md): チェックボックス、ラジオボタン、スイッチ、セレクト、入力補完、複数選択、スライダー、星の評価
- [日付と時刻](./components/dates.md): 日付、期間、時刻、月を選ぶ欄、カレンダー、祝日、予定表
- [色](./components/colors.md): カラーピッカー、色見本、スポイト、配色、コントラスト
- [絵文字ピッカー](./components/emoji.md): 絵文字を選ぶ。検索と肌の色も
- [アイコンピッカー](./components/icon-picker.md): 使う人にアイコンと色を選んでもらう
- [画面内キーボード](./components/keyboard.md): 券売機のような端末や暗証番号のための、画面の上のキー
- [現在地](./components/location.md): 端末が今どこにあるかをたずねる
- [ドラッグ&ドロップ](./components/drag-and-drop.md): 自分の要素を、一覧、木、ウィンドウの中や間で動かす

## データの表示

- [データ](./components/data.md): 並べ替えと絞り込みのできる表、表計算のような表、一覧、木、カンバン、アバター、タグ、数字、年表
- [ダッシュボード](./components/dashboards.md): 人が並べ替えられるウィジェット、期間、ログ、トレース、アラート、SLO
- [チャート](./charts.md): 棒、折れ線、面、円、散布図、ヒストグラム、ゲージ、ヒートマップ、ツリーマップ、ファネル、サンキー、スパークライン
- [地図](./maps.md): 国や地域を数で塗り分ける地図
- [道まで見られる地図](./street-map.md): 道まで拡大できる地図。ピンと、住所をたずねる欄
- [組織](./components/organizations.md): メンバー、招待、役割と権限、組織図、ワークスペースの切り替え
- [カードとチケット](./components/cards.md): クレジットカード、会員証、チケット。指で回せる
- [QR コードとバーコード](./components/codes.md): QR コードとバーコードを作る。ファイルにもできる
- [リンクのプレビュー](./components/links.md): 貼られたリンクのカードと、自分のページに付ける OGP のタグ

## ファイルと文書

- [ファイル](./components/files.md): フォルダ、サムネイル、アップロード、プレビューのあるファイルの一覧
- [ファイルへのコメント](./components/comments.md): PDF、表、自分のビューアーの、場所や言葉に付けるコメント
- [Markdown](./markdown.md): Markdown で書いた文を見せる。知らない人の文も安全に
- [Markdown エディター](./markdown-editor.md): ボタンとプレビューのある、Markdown を書く欄
- [リッチテキストエディター](./rich-text-editor.md): 見たまま書けて、Markdown で受け取れる欄
- [PDF ビューアー](./pdf.md): PDF を見せる。拡大、検索、サムネイル、コメント、保存
- [Excel と Word のビューアー](./office.md): `.xlsx` と `.docx` をページの中で読む
- [CSV と JSON のビューアー](./components/viewers.md): CSV を表で、JSON を木で見せる
- [コードと変更点](./code.md): 色分けしたコードと、2 つの版の差分
- [3D モデルビューアー](./model.md): GLB や STL などの 3D ファイルを、ページの中で回して見る
- [フォント](./components/fonts.md): フォントのファイルの中を見る。文字の一覧と試し書き

## チャットと通話

- [チャット](./components/chat.md): メッセージ、書く欄、添付、入力の候補
- [アシスタントとのチャット](./components/assistant.md): AI とのチャット。考えた過程、ツールの呼び出し、出典、評価、別の答え
- [メッセージのやり取り](./components/messaging.md): 人どうしのチャット。会話の一覧、リアクション、返信、メンション、既読、入力中
- [声での会話](./components/voice.md): アシスタントと声で話す画面と、マイクの音量
- [ビデオ通話](./components/calls.md): 人の並ぶ画面、操作のボタン、入る前の確認、着信、画面の共有

## 画像、動画、音

- [画像と動画](./components/media.md): 画像、ギャラリー、拡大表示、カルーセル、動画のプレーヤー、小窓
- [切り抜きとプロフィール画像](./components/cropping.md): 画像の切り抜きと、プロフィール画像のアップロード
- [写真やページへの書き込み](./components/drawing.md): 画像やページの上に、ペン、矢印、図形をかく
- [カメラ](./components/camera.md): 写真を撮る、QR コードとバーコードを読み取る
- [録音](./components/recorder.md): 声の録音と波形
- [再生](./components/playback.md): 音や動画の操作を自分で作る
- [音楽](./components/music.md): 再生バー、曲の一覧、ジャケット、歌詞

## 時計、電卓、ダイス

- [時計とタイマー](./components/time.md): 時計、カウントダウン、ストップウォッチ、タイマー
- [電卓](./components/calculator.md): 電卓
- [ダイス](./components/dice.md): ダイスを振る。`2d6+3` の形も

## 開発の道具

- [フレーム](./components/frames.md): ページの中のページ(`<iframe>`)と、その間のやり取り
- [端末の枠](./components/devices.md): ページの周りに、スマホ、タブレット、パソコンの枠を付ける
- [コードを実行する](./components/code-runner.md): 自分のページから切り離して JavaScript を動かす場所
- [ページを調べる道具](./components/page-tools.md): ページの寸法、輪郭、コントラストを調べる
- [画面の一部を画像で保存する](./components/picture-button.md): 1 つの要素を PNG の画像にする

## その他

- [よくある質問](./faq.md): 大きさ、ブラウザー、ライセンスなどの短い答え

<!-- translated from: 4409cdda64fa -->
