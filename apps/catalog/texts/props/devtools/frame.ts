/** The descriptions of the props in frame of devtools. */
export default {
  "What the page inside may do. Without it, a page of another origin runs its scripts and forms as itself, and cannot take the page around it elsewhere, open windows or start downloads; a page of the app's own origin runs them, but not as itself; `html` may do nothing. `false` takes the sandbox away: for a page of the app's own that it trusts. With `allow-scripts`, such a page and `html` do not get `allow-same-origin`, since they could take the sandbox off themselves.":
    {
      ja: '中のページにできること。書かないと、別のオリジンのページはそのページ自身としてスクリプトとフォームを使えますが、外側のページを別の場所へ移す、ウィンドウを開く、ダウンロードを始めることはできません。アプリと同じオリジンのページは、スクリプトとフォームを使えますが、自分自身としてではありません。`html` は何もできません。`false` は sandbox を外します。アプリが信頼する自分のページ用です。`allow-scripts` があるとき、自分のページと `html` には `allow-same-origin` が付きません。自分で sandbox を外せてしまうからです。',
      zh: '里面的页面可以做什么。不写时，其他来源的页面以它自己的身份运行脚本和表单，但不能把外面的页面带到别处、打开窗口或开始下载；与应用同源的页面可以运行脚本和表单，但不是以它自己的身份；`html` 什么都不能做。`false` 去掉 sandbox，用于应用信任的自己的页面。有 `allow-scripts` 时，自己的页面和 `html` 不会得到 `allow-same-origin`，因为它们可以自己去掉 sandbox。',
    },
  'What is in the frame, for screen readers: `Map of the office`.': {
    ja: 'フレームの中身。読み上げソフト用です。例: `Map of the office`',
    zh: '内嵌框架里是什么，供屏幕阅读器使用：`Map of the office`。',
  },
  'The address of the page to show.': {
    ja: '見せるページのアドレス。',
    zh: '要显示的页面的地址。',
  },
  'HTML to show instead of an address, as a page of its own: a mail, a preview. Its scripts do not run and it cannot reach the page around it, unless `sandbox` says so.':
    {
      ja: 'アドレスの代わりに見せる HTML。メールやプレビューなどを、独立したページとして見せます。`sandbox` で許さない限り、スクリプトは動かず、外側のページに手が届きません。',
      zh: '代替地址显示的 HTML，作为独立的页面：邮件、预览。除非 `sandbox` 允许，否则其中的脚本不会运行，也接触不到外面的页面。',
    },
  'The height in pixels, or any CSS length. With `fit`: the height until the page inside has said its own.':
    {
      ja: '高さ。ピクセルの数か、CSS の長さで書きます。`fit` があるときは、中のページが自分の高さを伝えるまでの高さです。',
      zh: '高度，像素数或任意 CSS 长度。有 `fit` 时：里面的页面报告自己高度之前的高度。',
    },
  'Width by height, instead of a height: `16 / 9`.': {
    ja: '高さの代わりに書く、幅と高さの比率。例: `16 / 9`',
    zh: '代替高度的宽高比：`16 / 9`。',
  },
  'As tall as the page inside, also when that changes. Works by itself for `html` and for a page of the same origin; a page of another origin has to call `connectParent` (`@najimu/devtools/frame`).':
    {
      ja: '中のページと同じ高さにします。高さが変わったときも付いていきます。`html` と同じオリジンのページではそのまま働き、別のオリジンのページは `connectParent`（`@najimu/devtools/frame`）を呼ぶ必要があります。',
      zh: '和里面的页面一样高，高度变化时也会跟随。对 `html` 和同源的页面自己就能工作；其他来源的页面需要调用 `connectParent`（`@najimu/devtools/frame`）。',
    },
  'With `fit`: never lower than this, in pixels.': {
    ja: '`fit` があるとき、これより低くなりません。ピクセルで書きます。',
    zh: '有 `fit` 时：不会低于这个像素数。',
  },
  'With `fit`: never taller than this, in pixels. The page inside then scrolls.': {
    ja: '`fit` があるとき、これより高くなりません。ピクセルで書きます。それより高い中のページはスクロールします。',
    zh: '有 `fit` 时：不会高于这个像素数。这时里面的页面会滚动。',
  },
  'The width the page inside is laid out at, in pixels: `1280`. Where the frame is narrower, the page is shown smaller instead of being squeezed.':
    {
      ja: '中のページをレイアウトする幅。ピクセルで書きます。例: `1280`。フレームのほうが狭い所では、ページを押し縮めずに小さく見せます。',
      zh: '里面的页面排版时使用的宽度，以像素为单位：`1280`。内嵌框架更窄时，页面会缩小显示，而不是被挤压。',
    },
  'The device features the page inside may use, as the `allow` attribute: `fullscreen; clipboard-write`.':
    {
      ja: '中のページが使ってよい端末の機能。`allow` 属性と同じ書き方です。例: `fullscreen; clipboard-write`',
      zh: '里面的页面可以使用的设备功能，写法与 `allow` 属性相同：`fullscreen; clipboard-write`。',
    },
  '`eager` loads it with the page. Otherwise it loads when it comes near the screen.': {
    ja: '`eager` はページと一緒に読み込みます。それ以外は画面に近づいたときに読み込みます。',
    zh: '`eager` 会和页面一起加载。否则在接近屏幕时加载。',
  },
  'Shown until the user asks for the frame: nothing is loaded before, so the other site learns nothing about the visit. A picture, or `true` for the button alone.':
    {
      ja: '利用者がフレームを頼むまで見せるもの。それまで何も読み込まないので、相手のサイトは訪問について何も知りません。絵を渡すか、ボタンだけにするなら `true` を渡します。',
      zh: '在用户要求显示内嵌框架之前显示的内容：在那之前什么都不加载，所以对方网站对这次访问一无所知。传一张图片，或传 `true` 只显示按钮。',
    },
  'After this many milliseconds without the page, the frame says so and offers to try again. `0` waits for ever. It cannot see a site that refuses to be framed: use `awaitLink` for that.':
    {
      ja: 'このミリ秒の間にページが届かないと、フレームはそう伝え、もう一度試せるようにします。`0` はいつまでも待ちます。埋め込みを断るサイトは見分けられません。それには `awaitLink` を使います。',
      zh: '经过这么多毫秒页面仍未出现时，内嵌框架会说明情况并提供重试。`0` 表示一直等待。它看不出拒绝被嵌入的网站：那种情况请用 `awaitLink`。',
    },
  'The link to the page inside, from `useFrameLink`.': {
    ja: '中のページとのリンク。`useFrameLink` で作ります。',
    zh: '与里面的页面的连接，来自 `useFrameLink`。',
  },
  'The page counts as there only once it has connected (`connectParent` inside). This is the one way to notice a page that the browser did not show.':
    {
      ja: 'ページがつながって（中で `connectParent` を呼んで）初めて、届いたものとして扱います。ブラウザーが表示しなかったページに気づく方法は、これだけです。',
      zh: '只有在页面连接之后（里面调用了 `connectParent`）才算页面已经出现。这是发现浏览器没有显示的页面的唯一办法。',
    },
  "The words when the page did not come, instead of the frame's own.": {
    ja: 'ページが届かなかったときの言葉。フレーム自身の言葉の代わりに出ます。',
    zh: '页面没有加载出来时显示的话，代替内嵌框架自己的话。',
  },
  'The page did not come in time.': {
    ja: 'ページが時間内に届かなかったときに呼ばれます。',
    zh: '页面没有按时加载出来时调用。',
  },
  'The user asked to try again. The frame loads the page again by itself.': {
    ja: '利用者がもう一度試すよう頼んだときに呼ばれます。ページはフレームが自分で読み込み直します。',
    zh: '用户要求重试时调用。内嵌框架会自己重新加载页面。',
  },
  "CSS for the page inside. It gets into `html`, into a page the app can read, and into a page that takes it (`connectParent({ takes: ['css'] })`). No other page can be given any.":
    {
      ja: "中のページ用の CSS。`html`、アプリが読めるページ、CSS を受け取るページ（`connectParent({ takes: ['css'] })`）に入ります。ほかのページには入れられません。",
      zh: "给里面的页面的 CSS。它会进入 `html`、应用能读取的页面，以及接受它的页面（`connectParent({ takes: ['css'] })`）。其他页面无法放入。",
    },
  "Gives the page inside the theme of where the frame is: light or dark, and the colors and sizes as `--najimu-*` properties, for its CSS to use. For the same pages as `css` (`takes: ['theme']`).":
    {
      ja: "中のページに、フレームのある場所のテーマを渡します。ライトかダークかと、色と大きさが `--najimu-*` のプロパティとして渡り、中のページの CSS で使えます。渡せるページは `css` と同じです（`takes: ['theme']`）。",
      zh: "把内嵌框架所在位置的主题交给里面的页面：浅色或深色，以及作为 `--najimu-*` 属性的颜色和尺寸，供它的 CSS 使用。适用的页面与 `css` 相同（`takes: ['theme']`）。",
    },
  "Functions to run in the page inside when it has come, each made by `frameScript(fn, ...args)`. In `html` they run only where `sandbox` has `allow-scripts`; a page of another origin has to take them (`takes: ['scripts']`).":
    {
      ja: "中のページが届いたときに、そこで動かす関数。それぞれ `frameScript(fn, ...args)` で作ります。`html` では `sandbox` に `allow-scripts` があるときだけ動きます。別のオリジンのページは受け取ると書いている必要があります（`takes: ['scripts']`）。",
      zh: "里面的页面到来后在其中运行的函数，每个都由 `frameScript(fn, ...args)` 生成。在 `html` 中，只有 `sandbox` 含有 `allow-scripts` 时才会运行；其他来源的页面必须接受它们（`takes: ['scripts']`）。",
    },
  'How much of the address of your page the page inside is told, as in HTML.': {
    ja: '中のページに、あなたのページのアドレスをどこまで知らせるか。HTML と同じです。',
    zh: '告诉内部页面多少关于你的页面地址的信息，与 HTML 相同。',
  },
  'The page inside has loaded.': { ja: '中のページが読み込まれました。', zh: '内部页面已加载。' },
};
