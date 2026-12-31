# 新着情報

版ごとに増えたものを、新しい順にまとめています。版を上げるときにアプリで直すところは、[版を上げる](./upgrading.md)にあります。変更の全部は
[GitHub のリリース](https://github.com/aozame-io/najimu/releases)で見られます。

```sh
bun add @najimu/ui   # 0.2.1
```

アプリで使う `@najimu` のパッケージは、全部同じ版にそろえてください。

## 0.2.1 {#021}

0.2.0 のあとの、おもな変更です。小さい書き直しが 2 つと、動きの変わる所が少しあります。入れる前に[版を上げる](./upgrading.md#new-in-021)を読んでください。くわしくは、下のアルファ版の節にあります。

- 行が 200 を超える `DataTable` と、2,000 を超える `Tree` は、見えている所の近くの行だけをページに置きます。1 万行でも速いままです。[行の多い表](./components/data.md#long-tables)を見てください
- `DataTable` に、[ページ送り](./components/data.md#pages-of-a-table)の `pageSize` と、上の行だけを出す `showFirst` が付きました
- `Tree` の行にリンク、ボタン、印、`menu` を付けられ、見出しは畳めます。`Menu` には入れ子の `SubMenu` が付き、`Menu` と `Popover` は `open` でアプリから開けます
- `Checkbox`、`Radio`、`RowButton`、`PictureCard`、`FileButton` と、メニューなどからファイルを選ぶ `pickFiles` が増えました。`Tabs` は `vertical` で縦に並びます
- グラフに `BoxPlot` と `Waterfall` が増えました。`BarChart` には[棒に重ねる線](./charts.md#a-line-over-the-bars)と、起きたことを縦の線で示す `events` が付きました
- `WidgetDashboard` に、元に戻す、やり直す、複製、一覧のまとまりと検索が付きました
- 新しいパッケージ `@najimu/heic` で、[iPhone の写真](./components/media.md#photos-of-an-iphone)をどのブラウザーでも表示できます
- 入力の部品が React Hook Form でも使えます。`setUpTestDom()` は、jsdom と happy-dom を[テスト](./testing.md)で使えるようにします
- `@najimu/ui` に英語のガイドが入り、部品ごとの短いページもできました。[AI に使わせる](./ai.md)を見てください
- 印刷すると、`AppLayout` は中身だけを、明るい色で出します

## 0.2.1-alpha.11 {#021-alpha11}

- `DataTable` に `pageSize` を足しました。全部の行を並べ替えて絞り込んでから、ページに分けます。行の `id` に数も使え、`<table>` にも名前が付きます。`Pagination` は `onChange` があれば `href` を省けます。[表のページ送り](./components/data.md#pages-of-a-table)を見てください
- `Tree` の見出しは `collapsible` で畳めます。木に `menu` を渡すと、開いたときだけ作るメニューが各行に付きます。行には `label` と `name` を付けられます
- `Popover` は `open` でアプリから開けて、中の何かが効いていることを `active` で示し、`<iframe>` を押しても閉じます。中身を関数で渡すと、初めて開くときに呼ばれるようになりました。開く前の中身を探すテストの直し方は、[版を上げる](./upgrading.md)を見てください

## 0.2.1-alpha.10 {#021-alpha10}

- 行が 200 を超える `DataTable` は、見えている所の近くの行だけをページに置くようになりました。1 万行の表が、これまでの 20 分の 1 ほどの時間で出ます。境目は `wholeUpTo` で変えられ、`wholeUpTo={Infinity}` ならいつも全部を置きます。ブラウザーの検索では、置いていない行は見つかりません。詳しくは[行の多い表](./components/data.md#long-tables)にあります。下のほうの行を探すテストの直し方は、[版を上げる](./upgrading.md)を見てください
- `RichSelect`、`ComboBox`、日付の欄など、いくつもの要素でできた入力の部品が、`ref`・`onFocus`・`onBlur`・`data-*` を受け取ります。React Hook Form でも使えます
- `Checkbox` と `Radio` を足しました。`Choice` に `type` を付けたものと同じで、`Choice` もそのまま使えます
- `@najimu/ui/testing` の `setUpTestDom()` で、jsdom と happy-dom に無いものを足せます。[テスト](./testing.md)を見てください
- `@najimu/ui` に英語のガイドが Markdown で入りました。`node_modules/@najimu/ui/docs/llms.txt` と、その隣のページです。AI は、ネットワークが無くても、インストールした版のガイドを読めます。ダウンロードは約 725KB から約 1,080KB に増えますが、アプリのバンドルは変わりません。`AGENTS.md` に貼る文も新しくなりました（[AI に使わせる](./ai.md)）
- アプリが `open` でダイアログを閉じた直後のトーストが、出るようになりました。`Menu` の項目が入力欄やダイアログにフォーカスを移したとき、メニューのボタンへ戻らなくなりました
- `locale` の言語の `words` を渡していないと、開発中だけコンソールで知らせます。React の型エラーに、長い型の中身ではなく `DialogProps` のような名前が出ます
- ガイドを「モーダル」「ドロップダウン」などの言葉でも探せるようになり、ほかのライブラリから来た人のページもできました。`@najimu/docs` では `search.synonyms` で同じことができます

## 0.2.1-alpha.9 {#021-alpha9}

- AI 向けの `llms.txt` に、各ページの説明と部品の名前が付きました。部品と関数には、`parts/DataTable.md` のような短いページも 1 つずつあります。`AGENTS.md` に貼る文は[AI に使わせる](./ai.md)で新しくなっています
- 説明の無かった約 490 個の props に説明が付き、ガイドでもエディターでも読めます。ガイドには、props の型の中身と、フックに渡す設定と返り値も載りました

## 0.2.1-alpha.8 {#021-alpha8}

- `BarChart` と `LineChart` に `events` を渡すと、リリースなど、その行で起きたことを縦の線と短い名前で出せます。`TimeSeriesChart` と同じ形です
- `Tree` の項目に、`NavList` と同じ `href`・`mark`・`actions`・`section` を付けられます
- `Menu` は `open` でアプリから開けて、項目を関数で渡すと開くときに作り、`header` で上に説明を出せます。`checked` のある項目も `closesMenu` で閉じます
- `nav` のある `AppLayout` の中で行が出入りするとき、ページ全体のスタイルを計算し直さなくなり、要素の多い画面が速くなりました
- スマホの幅で、行の名前を `<th>` で書いた長い `Table` の行の出し入れが、ずっと速くなりました

## 0.2.1-alpha.7 {#021-alpha7}

- 長い `Tree` の矢印キーが速くなりました。描くたびに、見えている所を調べ直さなくなりました

## 0.2.1-alpha.6 {#021-alpha6}

- 長い `Tree` でページに残る行が減り、見えている行とその前後だけになりました
- `pickFiles` と `FileButton` に、ファイルを選ばずに閉じたときの `onCancel` が付きました

## 0.2.1-alpha.5 {#021-alpha5}

- `Tree` に `wholeUpTo` が付きました。開いている行がこの数を超えると、見えている所の近くの行だけをページに置きます。省くと 2,000 で、何度も描き直す木では下げると速くなります。見終わった行がページに残り続けることもなくなりました
- 長い一覧で、変わった行だけを描き直すようになりました。対象は、選ぶ欄の一覧、`CommandPalette`、`LogView`、`TraceView`、`AlertList`、`EventTimeline`、`ConversationList`、`TrackList`、`UploadList`、`DownloadList`、`MemberList`、`InvitationList` です。`SwipeActions` がたくさんあるときの最初の表示も速くなりました

## 0.2.1-alpha.4 {#021-alpha4}

- `Menu` と `ContextMenu` の項目から、横にさらに項目を開く `SubMenu` を足しました。`pickFiles` は、メニューの項目やショートカットからファイルを選ぶ窓を開きます。`FileButton` は `directory` でフォルダごと選べ、`PictureCard` には `size="s"` が付きました。iPhone と iPad でも、独自の拡張子のファイルを選べます
- スマホで `WidgetDashboard` の一覧がダッシュボードに重なって広く出て、検索しやすくなりました。中からドラッグすると、一覧はよけます。一覧を開いたままでも、右端までウィジェットを置けるようになりました
- グラフに触れたときの数の吹き出しが、グラフの幅に収まるようになりました。スマホや狭いパネルで、数が切れたり、パネルの中が横に動いたりしません

## 0.2.1-alpha.3 {#021-alpha3}

- `Tabs` と `TabList` に `vertical` を付けると、タブが中身の横に縦に並び、上下の矢印キーで動きます。[タブ](./components/navigation.md#views-of-one-page)を見てください
- `Tree` で開いている行が 2,000 を超えると、見えている所の近くの行だけをページに置き、速さを保ちます。残りの行はブラウザーの検索（Ctrl+F）にも印刷にも出ないので、絞り込む欄を付けてください
- Mac と Linux のアプリの WebView で、`DocumentTabs` と `transfer` を付けた `DragArea` を、続けて何度もドラッグできるようになりました。リストの上に入ってすぐに放しても、失われなくなりました
- グラフの右端の長い名前（「6/9（火）」など）が外に出て、狭い画面が横に動くことがなくなりました。スマホで前の名前と重なるときは、最後の名前を書きません
- `@najimu/markdown` の中の marked を 18.4.4 に上げました。長いリストや引用で遅くなりにくくなり、表・リンク・強調の一部のまれな書き方を正しく読みます

## 0.2.1-alpha.2 {#021-alpha2}

- 全体を押せる行 `RowButton`、上に絵のあるカード `PictureCard`、ファイルを選ぶボタン `FileButton` を足しました。`Dialog` に `fullscreen`、`Heading` に `level={4}`、ツールバーの道具と `Menu`、`ContextMenu`、`ColorSwatches`、`Disclosure` に `size` が付きました。文字を入れた `Tool` は、文字に合わせて幅が広がります
- `WidgetDashboard` に、`editing` の間の「元に戻す」と「やり直す」（Ctrl+Z）、一覧をまとめる `group` と長い一覧の検索、`editor` で配列やオブジェクトを持てる `data`、高さを中身に合わせる `grows` を足しました。[ウィジェットを用意する](./components/dashboards.md#your-widgets)を見てください
- `WidgetDashboard` を並べたとおりに出す幅が無いとき、ウィジェットの高さが中身に合わせて伸びます（`maxSize` まで）。スマホではウィジェットの一覧を閉じて始め、列が多くても `editing` の間に横へスクロールしなくなりました
- グラフを 2 つ足しました。`BoxPlot` は[種類ごとの散らばり](./charts.md#how-several-kinds-are-spread)を比べ、`Waterfall` は[何が増えて何が減ったか](./charts.md#what-made-it-more-or-less)を見せます
- `BarChart` の系列に `shape: 'line'` を付けると、棒の上に線を重ねられます。[棒に重ねる線](./charts.md#a-line-over-the-bars)を見てください
- 印刷すると、`AppLayout` は中身だけを出し、グラフの棒と色が残り、ダークテーマはライトの色になります。印刷のときに横のメニューなどを隠していた自分の CSS は消せます
- `DataTable` に `showFirst` を渡すと、上から決めた数の行だけを出し、続きは「もっと見る」で出ます。並べ替え、絞り込み、合計は全部の行が対象です

## 0.2.1-alpha.1 {#021-alpha1}

0.2.0 から上げるときに、書き直すところはありません。

- `@najimu/heic` を入れると、iPhone の写真（HEIC）を開けないブラウザーでも、画像を出す部品で表示できます。`<UiProvider decodeImage={decodeHeic}>` と書きます。
  [iPhone の写真](./components/media.md#photos-of-an-iphone)を見てください
- `WidgetDashboard` で、ウィジェットを編集する欄に「複製」が付き、足したウィジェットの所まで画面が動いて少しの間目立ちます。小さい `DonutChart` の数字が輪に重ならなくなりました。
  保存した並びの移し方は [`Dashboard` から移す](./components/dashboards.md#from-a-dashboard)を見てください
- 幅 360px のスマホで、`DateRangePicker` の 2 つの日付とカレンダーのボタンが 1 行に収まります。画面の幅が 480px 以下のとき、すき間を詰め、指で使う端末の数字を 16px にします

## 0.2.0 {#020}

0.1.4 の次の正式版です。名前の変わった props があり、文字と操作する部品は大きく、主な色は墨になりました。入れる前に[版を上げる](./upgrading.md#new-in-020)を読んでください。
0.1.4 から上げるアプリにとって、おもに新しいものは次のとおりです。

- 部品の見た目が新しくなりました。色や大きさなど、[テーマ](./theming.md)の `tokens` で変えられるものも増えました
- 入力の部品が自分で値を持てるので、状態を書かずにフォームを作れます。[フォーム](./forms.md#values)を見てください
- アプリの横に置くページの一覧 [`Sidebar`](./components/navigation.md#a-sidebar) が増えました。フォルダと検索も付けられます
- パッケージが 2 つ増えました。メンバー、権限、チームを扱う [`@najimu/organization`](./components/organizations.md) と、ドキュメントのサイトを作る
  [`@najimu/docs`](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme)（英語）です
- [ビデオ通話](./components/calls.md)の画面と、[監視の画面のためのチャート](./charts.md#numbers-that-are-watched)が増えました
- [フレームワークなしで使う](./without-a-framework.md)部品が増えました
- ガイドに、[React](./frameworks/react.md)、[Next.js](./frameworks/nextjs.md)、[Astro](./frameworks/astro.md)、[Preact](./frameworks/preact.md)、[Hono](./frameworks/hono.md)のページが入りました

くわしくは、下のアルファ版の節にあります。0.2.0-alpha.9 のあとに変わったのは、次のとおりです。

- `@najimu/dashboard` に `WidgetDashboard` が増えました。使う人が一覧からウィジェットを選び、好きな場所と大きさに置いて、見せる内容を変えられます。
  [ダッシュボード](./components/dashboards.md#a-dashboard-that-people-make-themselves)を見てください。チャートと `BarList` に `height="fill"` を付けると、置いた所と同じ高さになります
- `DocumentTabs` が増えました。使う人が開いているファイルやページのタブです。マウス、指、キーボード、メニューのどれでも、閉じたり並べ替えたりできます。
  [開いているファイル](./components/navigation.md#files-that-are-open)を見てください
- `DragArea` に `transfer` を付けると、アプリのほかのウィンドウとの間でもドラッグできます。[ほかのウィンドウ](./components/drag-and-drop.md#other-windows)を見てください
- `Video` は読み込み中であることを真ん中に出し、再生中はボタンを隠します。マウス、タップ、キーボードで出ます。タップでは止まらなくなりました。`MediaSeek` の線は、読み込んだ範囲が
  見分けやすくなりました。`useMedia` に `loading` が増えました
- `Table` と `@najimu/ui/dom` の `table` に `compact` を付けると、行が低くなります。場所の少ないパネル用です
- `@najimu/devtools` の `createInspector` に `labelDelay` を付けると、要素の説明を待ってから出したり、枠だけにしたりできます。あとから変えるのは `setLabelDelay` です
- `@najimu/ui/dom` の `colorField` と `colorInput` は、Enter を押したときにも、書いたものを渡します。フォームが送られるより先に渡ります
- `@najimu/docs` の検索で、打った言葉とぴったり同じ題のページが、いちばん上に出るようになりました。質問の言葉が入っているページが、意味の近いページに押されて下がることも減りました
- `@najimu/docs` の上の帯で、スマホに収まらない長い名前は、隠さずに「…」で縮めます
- Safari で、日本語の変換を決める Enter が、項目を選んだり、コマンドを動かしたり、欄を保存したりしないようにしました。`ComboBox`、`CommandPalette`、`InlineEdit`、`DataGrid` などです
- `Frame` の `src` も、リンクのアドレスと同じ決まりで確かめます。部品が要素に渡す props は、値が文字でないときも確かめるようになりました。[版を上げる](./upgrading.md#props-that-can-no-longer-be-written)を見てください
- `ChatText` にとても長いアドレスがあっても、ページが遅くならなくなりました
- `najimu-docs dev` と `najimu-docs preview` は、サイトのファイルだけを返します
- React 18、Preact 10、Hono 4 と、それより古いバージョンのアプリは、エラーで止まるようになりました。これまで Bun では何も言われずにインストールでき、一部の部品だけが壊れることが
  ありました。[インストール](./install.md)を見てください

## 0.2.0-alpha.9 {#020-alpha9}

- `@najimu/docs` の意味の検索が、ふだんの言葉でもっと当たるようになりました。日本語と中国語でよく効きます。読む人のブラウザーが読み込む量は約 18 MB で、前より 1 MB 増えます。
  組み立てで取るモデルは 25 MB です。日本語と中国語では、ふつうの検索の準備も速くなりました
- `@najimu/docs` の検索で、意味の近いページが少し遅れて出たときも（3秒まで）、いちばん上が選ばれるようになりました。マウスを動かしたり、スクロールしたり、矢印キーを使ったりしたあとは、
  選んでいる行は動きません
- `@najimu/docs` の上の帯の並びが変わりました。一番左がサイドバーのボタンで、ロゴ、名前、短くした版（`alpha.9` など）が続きます。サイドバーを開け閉めしても動きません。
  リンクは検索のすぐ左、目次のボタンは右端です。幅 1100px までは、リンクがメニューの中に入ります。サイドバーは 264px より細くできなくなりました
- `CommandPalette` と `@najimu/docs` の検索は、外側を押すと閉じるようになりました。スマホには Escape が無く、閉じ方がありませんでした
- `@najimu/ui/dom` の `colorField` と `colorInput` に `format: 'text'` を付けると、色でない言葉も受け取ります。[フレームワークなしで使う](./without-a-framework.md#what-there-is)を見てください。
  狭い所の `colorField` は、色のボタンを次の行に送る前に、文字の欄を縮めます
- `CodeBlock`、`Markdown`、`LogText` のコードと、コメントを開くボタンの数字が、テーマの書体で出るようになりました。これまでは、ブラウザーの書体でした
- `nav` と `aside` の両方がある `AppLayout` で、縦向きのタブレットの中身が狭くならなくなりました。幅 1056px までは、`aside` を上のバーのボタンで引き出します。
  [レイアウト](./components/layout.md)を見てください

## 0.2.0-alpha.8 {#020-alpha8}

- `@najimu/ui/dom` の `colorField`、`colorInput`、`colorSwatches` に `format: 'css'` を付けると、CSS の色なら何でも受け取り、書いたまま渡します。あとから色を変える `setColor` も入りました。
  [フレームワークなしで使う](./without-a-framework.md#what-there-is)を見てください
- `Disclosure` に `onToggle` が入りました。`@najimu/ui/dom` の `disclosure` の `title` に要素を渡しても、TypeScript のエラーになりません
- ショートカットで `Dialog` や `CommandPalette` を開いてすぐに打っても、最初の文字が抜けなくなりました
- `@najimu/docs` で、サイトのリンクに大きい絵を付けられます。`image` に書くか、`head` に `og:image` を書いてください。プレリリースのページに出す入れ方のコマンドは、`install` で変えられます。[設定（英語）](https://github.com/aozame-io/najimu/tree/main/packages/docs#config)を見てください
- `@najimu/docs` で、GitHub の注意書き（`> [!WARNING]`）が箱になります。ページをコピーするメニューから `llms.txt` を開けます。Markdown のページには、どのガイドのものかを書き、
  絵で作ったトップへは画面の URL でつなぎます。目次の名前は `README.md` に書いたとおりに出て、最初の文字を大文字に変えません
- `@najimu/docs` の検索で、文で聞いたときに、意味の近いページのいちばん上が選ばれるようになりました。これまでは、言葉で見つかったページが選ばれたままでした
- `@najimu/docs` のガイドで、縦向きのタブレットの本文が狭くならなくなりました。幅 1056px までは、目次を上のバーのボタンで引き出します
- スマホで、文字の幅が広い書体でも、列の少ない表が横にスクロールせずに収まるようにしました。[一覧と表](./components/data.md#tables-on-a-phone)を見てください
- 狭い所で、`Notice` とトーストのボタンが文字の下に回るようになりました。`SettingRow` の短いボタンは、文字の右に残ります。`Notice` の閉じるボタンは `.najimu-actions` の外に出たので、
  そこを探しているテストは `[data-notice] button` にしてください
- `GuideTips` は、画面が出た直後にフォーカスが入った欄にも説明を出すようになりました。これまでは、出ないことがありました
- `@najimu/media` の `Image` に `decode` を渡したとき、読み込めなかったという表示が一瞬出ることが無くなりました

## 0.2.0-alpha.7 {#020-alpha7}

- `@najimu/docs` に `search.meaning` を書くと、文で検索したときに意味の近いページも出ます。[使い方（英語）](https://github.com/aozame-io/najimu/tree/main/packages/docs#search-by-meaning)を見てください
- `CommandPalette` に `ready` を渡すと、上に行が後から足されても、選んでいる所が動きません。[メニュー、ダイアログ、ポップオーバー](./components/overlays.md#all-actions-by-name)を見てください
- スマホで、表の行の名前の列が前より狭くなるようにしました。列の少ない表なら、横にスクロールせずに収まります。[一覧と表](./components/data.md#tables-on-a-phone)を見てください
- `@najimu/maps` と `@najimu/street-map` を同じアプリで使っても、地図とボタンの見た目が互いに変わらなくなりました
- `before` や `after` を付けた `TextField` が、狭いフォームからはみ出さなくなりました
- `astro build` で、アイランドの外にある部品のスタイルが消えなくなりました。Najimu のために書いた `vite.resolve.noExternal` は消せます。[Astro](./frameworks/astro.md)を見てください
- ガイドに、[React](./frameworks/react.md)、[Next.js](./frameworks/nextjs.md)、[Astro](./frameworks/astro.md)、[Preact](./frameworks/preact.md)、[Hono](./frameworks/hono.md)のページが入りました

## 0.2.0-alpha.6 {#020-alpha6}

ボタンの props が変わり、文字と操作する部品が大きくなります。上げる前に[版を上げる](./upgrading.md#the-colors-are-ink)を読んでください。

- Najimu のロゴが新しくなり、主な色が墨になりました。ライトテーマではほぼ黒、ダークテーマではほぼ白です。自分の `accent` を渡しているアプリでは、その色のままです。
  前の色に戻すコードは[版を上げる](./upgrading.md#the-colors-are-ink)にあります
- 部品の見た目が新しくなりました。文字と操作する部品が大きくなり、アプリの横のメニューは窓の上から下まで通ります。墨で塗りつぶすのは、押してほしいボタンだけです。
  `Button` の強さは `emphasis` と `tone` で書きます。書きかえる props は[版を上げる](./upgrading.md#buttons-say-how-strong-they-are)にあります
- `tokens` に `surfaceRaised`、`buttonBorder`、`lineHeight` が増えました。`Muted` には `size="s"`、`Disclosure` と `Accordion` には `className` が付きました。暗い色を渡すときの
  書き方は[テーマ](./theming.md#colors-that-are-dark)にあります
- `UiProvider` を使ったページは、上と下の端で跳ね返らなくなりました。ページの上に開いたものをスクロールしても、後ろのページは動きません。[テーマ](./theming.md#the-top-and-the-bottom-of-the-page)を見てください
- `@najimu/ui/dom` に、タブ、表、折りたたみ、色の欄、ファイルの欄、`kbd`、`buttonLink`、`iconButton`、`toolLink`、ボタンの `size` が入りました。[フレームワークなしで使う](./without-a-framework.md#what-there-is)を見てください
- `Table` に `narrow="stack"` を付けると、幅が足りないときに行のセルが縦に積まれます。`TableSection` は、下に続く行をまとめる見出しです。[一覧と表](./components/data.md#tables-on-a-phone)を見てください
- `IconButton` に、押したままにする `pressed` が付きました。[ツールバー](./components/toolbars.md)に置くリンクは `ToolLink` です
- 新しいパッケージ `@najimu/docs` で、Markdown のフォルダと設定ファイル 1 つから、このサイトのようなドキュメントのサイトを作れます。色やロゴはプロジェクトのものにできます。
  パッケージごとのガイドを 1 つのサイトに置くこともできます。[README](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme)（英語）を見てください

## 0.2.0-alpha.5 {#020-alpha5}

今ある `AppLayout` の動きも変わります。[版を上げる](./upgrading.md#what-behaves-in-another-way)を見てください。

- アプリのページの一覧に、名前、検索、一番下の欄を付ける `Sidebar` が入りました。`NavList` には、見出し（`section`）、フォルダ、`collapsible`、`mark`、`actions` が
  付きました。[ナビゲーション](./components/navigation.md#a-sidebar)を見てください
- `AppLayout` に `remember` を付けると、両側の幅と開閉を覚えるので、アプリで保存のコードを書かずに済みます。`navOpen` と `onNavOpenChange` も付きました。
  パソコンの狭いウィンドウでもメニューが横に残ります。[レイアウト](./components/layout.md#a-side-panel-at-the-end)を見てください
- `AppLayout` の両側の端を押しても、ページがスクロールしなくなりました

## 0.2.0-alpha.4 {#020-alpha4}

- `useDevice` で、ウィンドウの幅に関係なく、スマホ、タブレット、パソコンのどれで見ているかと、その OS が分かります。`deviceOf` は、フレームワークなしでも、サーバーでも使えます。
  [スマホとタブレット](./phones.md#a-phone-a-tablet-or-a-computer)を見てください

## 0.2.0-alpha.3 {#020-alpha3}

- `TreeSelect` の行の矢印を押すと、その行の開閉だけをします。前は、その行も選ばれていました
- システムのハイコントラストでも、`Select` の矢印が消えなくなりました

## 0.2.0-alpha.2 {#020-alpha2}

- `@najimu/organization` に、部署と所属する人を整理する `OrgEditor` と、人、部署、役職を選ぶ欄 `OrgSelect` があります。[組織](./components/organizations.md#departments-and-their-people)を見てください
- CSS をページの中に持つ使い方では、`@najimu/charts/styles/barChart.css` のように、使うチャートの CSS だけを読めます。[チャート](./charts.md#only-the-styles-of-some-charts)を見てください
- `StateTimeline`、`Treemap`、`Sankey` でも、Esc で数字の表示が消えます
- 開いている `Dialog`、`ConfirmDialog`、`Drawer`、`FilePreview` などをアプリが画面から外しても、フォーカスは開く前の場所に戻ります。`onCancel` で外しても同じです

## 0.2.0-alpha.1 {#020-alpha1}

0.2.0 の最初のアルファ版です。名前の変わった props があるので、入れる前に[版を上げる](./upgrading.md#new-in-020)を読んでください。

### 新しい部品 {#new-parts}

- 組織を管理する部品のパッケージ `@najimu/organization` が増えました。メンバー、招待、権限、チームを扱えます。[組織](./components/organizations.md)を見てください
- `@najimu/chat` にビデオ通話の画面が入りました。`VideoCall`、`CallLobby`、`IncomingCall` と、カメラとマイクを扱う `useCallMedia` です。[ビデオ通話](./components/calls.md)を見てください
- `@najimu/charts` に、監視の画面のためのチャートが増えました。`TimeSeriesChart`、`Gauge`、`Histogram`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`、`Candlestick`、
  `Treemap`、`Funnel`、`Sankey` です。[チャート](./charts.md#numbers-that-are-watched)を見てください
- `@najimu/dashboard` に、`TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList`、`ServiceGoal` が増えました。[ダッシュボード](./components/dashboards.md#the-time-that-all-of-it-shows)を見てください
- `StageLayout` が増えました。動画や通話の横にチャットなどを並べ、シアター表示にもできます。[画像と動画](./components/media.md#a-video-with-a-chat-beside-it)を見てください
- どんな一覧も絞り込める `FilterBar` と、候補の出る検索欄の `SearchBox` が入りました。[データ](./components/data.md#searching-and-filtering)へ
- 日付と時刻をまとめて選ぶ `DateTimePicker` が入りました。カレンダーは `jumps` で遠い月へ移れ、`onMonthChange` で出ている月が分かります。[日付](./components/dates.md#a-day-with-a-time)へ

### フォームと入力欄 {#forms-and-fields}

- `RichSelect`、`TreeSelect`、`ComboBox`、`MultiSelect`、`ListBox`、`Slider`、`RangeSlider`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker`、`MonthSelect`、`TimeSelect`、
  `SegmentedControl`、`ColorPicker`、`ColorGroup`、`ColorPopover` では、`value`、`defaultValue`、`onChange` のどれも省けます。`name` を付ければ、状態を持たずに
  フォームで使えます。[フォーム](./forms.md#values)を見てください
- `FormField` の `required` は、言葉を書かなくても、ページの言語で「必須」と出ます
- `FormField` は `limit` で文字数を数え、`TextArea` は `grows` で文に合わせて伸びます。[フォーム](./forms.md#how-long-a-text-may-be)へ
- `ComboBox` と `MultiSelect` は、`onCreate` で一覧に無いものを足せます。`MultiSelect` には `max` もあります。[選ぶ部品](./components/choosing.md#words-that-are-not-in-the-list-yet)へ
- `DropZone` に `maxFileSize` と `maxFiles` が付き、`onRefuse` に理由が届きます。[ファイル](./components/text-fields.md#files)へ
- `SegmentedControl` に `disabled` が付きました
- `MonthSelect` は、アプリが値を消すと空になります

### ダイアログ、メニュー、お知らせ {#dialogs-menus-and-messages}

- `Dialog`、`ConfirmDialog`、`Drawer`、`CommandPalette` は `open` と `onClose` を受け取ります。このとき `id` は要りません。`ConfirmDialog` には `onCancel` もあります
- `ToolButton` にも、`Button` と同じ `opens` と `closes` が付きました
- `MenuItem` に、リンクにする `href`、`tone="danger"`、`disabled` が付きました。[メニュー](./components/overlays.md#a-list-of-actions)を見てください
- `Popover` の中身を関数で書くと、中から閉じられます
- `CommandPalette` に、サーバーで探すための `onSearch` が付きました
- トーストに `id`、`title`、`busy` を渡せます。同じ `id` の次のトーストは、その場で入れ替わります。`Notice` にも `busy` が付きました

### データ、チャート、メディア {#data-charts-and-media}

- `DataTable` に、合計の行（列の `total`）、開く行（`details`）、隠せる列（`hideable`）が付きました。[データ](./components/data.md#totals-details-and-hidden-columns)を見てください
- `Steps` に `description` と `error` と戻る操作が、`NavList` と `BottomNav` の項目に `count` が付きました。[ナビゲーション](./components/navigation.md#steps)へ
- `BarChart` は `stacked="share"` で 100% の内訳を積み上げ、系列の `rowColors` で色の意味を書けます。`BarChart`、`LineChart`、`DonutChart` には、押したときの `onOpen` が付きました
- `Dashboard` のウィジェットは、`enlargeable` でページ全体に広げられ、`description` も書けます。`DataGrid` に `onSort` と `onAdd`、`Board` の列に `actions` と `footer`、`Schedule` の予定に
  `place` が付きました
- `value` の無い `Progress` は、進んでいることだけを見せます。`max` は省くと 1 です。`ProgressCircle` と `Meter` も同じです
- `MiniWindowHost` の小さいウィンドウは、端をドラッグして幅を変えられます。中の `Video` には、隅へ送るボタンが付きます。`useMiniWindow().dock()` でも送れます
- `ChatMessages` に `compact` が付きました。動画の横の、書き込みの多いチャットのためです
- `@najimu/icons` に、手、電話を切る、カメラを切る、画面の共有のアイコンが増えました

### 直したところ {#corrections}

- `SearchField` は、アプリの `onKeyDown` も呼びます。前は呼んでいませんでした
- Safari でも、`DateField`、`TimeField`、日付を選ぶ部品の欄を押すと、中の数字が選ばれます。前は、続けて打った数字が元の数字の間に入っていました
- Safari で `Gallery` と `Carousel` が動いている途中に続けて押しても、正しい画像で止まります
- 写真ギャラリーとカルーセルが、急いで続けて押しても途中で止まらなくなりました
- 長いコードのあるページを画像で保存しても、固まらなくなりました

## 0.1.4 {#014}

- `UiProvider` の `tokens` に `headingSize`、`fontWeight`、`fontWeightBold`、`space`、`shadow`、`shadowSmall`、`chartColors` が増えました。[テーマ](./theming.md)を見てください
- `BarChart` は `rowColor` で 1 本ごとに色を変えられます。`BarList` は `null` と `note` を受け取り、`ScatterChart` には押したときの `onOpen` が付きました。[チャート](./charts.md)を見てください
- `EventTimeline` は、重ならない `periods` を同じ列にまとめます

## それより前の版 {#older-versions}

- [0.1.3](https://github.com/aozame-io/najimu/releases/tag/v0.1.3): 長いリスト、表、アコーディオンが速く動くようになり、[サンプルアプリ](./samples.md)が入りました。`EventTimeline` に `open` が付きました
- [0.1.2](https://github.com/aozame-io/najimu/releases/tag/v0.1.2): [フレームワークなしで使う](./without-a-framework.md)小さな部品が入り、アプリに入るコードが減りました
- [0.1.1](https://github.com/aozame-io/najimu/releases/tag/v0.1.1): `Carousel` と `EventTimeline` を直し、`ScatterChart` で日付と時刻を使えるようにしました。[ページを調べる道具](./components/page-tools.md)も入りました
- [0.1.0](https://github.com/aozame-io/najimu/releases/tag/v0.1.0): 最初の版です

<!-- translated from: 161e08ff1693 -->
