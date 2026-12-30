/** The descriptions of the props in appLayout of ui. */
export default {
  'At the end of the bar: a theme switch, a menu of the account.': {
    ja: 'バーの終わりに置くもの。テーマの切り替えや、アカウントのメニューなど。',
    zh: '顶部栏末尾的内容，例如主题切换或账户菜单。',
  },
  'How wide the content gets: 400px for a sign-in, 720px for a form or a text, 1100px, or all there is.':
    {
      ja: '中身の幅の上限。ログインなら 400px、フォームや文章なら 720px、ほかに 1100px か、画面の幅いっぱい。',
      zh: '内容的最大宽度：登录页 400px，表单或文章 720px，此外还有 1100px 和占满全部宽度。',
    },
  'In the middle of the window, for a page with one small thing on it.': {
    ja: '中身をウィンドウの真ん中に置きます。小さいものが 1 つだけのページに使います。',
    zh: '放在窗口中央，用于只有一个小东西的页面。',
  },
  'The name of the app: over the pages, which reach the top of the window, else at the start of the bar. With a `Sidebar` that has a `title` itself it stays in the bar, where the name of the page fits too.':
    {
      ja: 'アプリの名前。ページの一覧があれば、窓の一番上まで通ったその列の頭に、なければバーの先頭に出ます。`title` のある `Sidebar` を入れたときはバーに残るので、ページの名前にも使えます。',
      zh: '应用的名称。有页面列表时，显示在一直通到窗口顶部的那一列的开头，否则显示在顶部栏的开头。放入带有 `title` 的 `Sidebar` 时，它留在顶部栏，也可以用来写页面的名称。',
    },
  'The page itself.': { ja: 'ページの中身。', zh: '页面的内容。' },
  'Beside the content, at the end: the details of what is chosen, settings, the headings of the page, a chat. A button in the bar closes and opens it. On a small screen it is in a `Drawer`: up to 760px, and with `nav` up to 1056px, so that a tablet held upright has room for the content.':
    {
      ja: '中身の横、終わりの側に出すもの。選んだものの詳細、設定、ページの見出しの一覧、チャットなど。バーのボタンで閉じたり開いたりできます。小さい画面では `Drawer` に入ります。境は 760px で、`nav` もあるときは、縦向きのタブレットでも中身を読めるように 1056px です。',
      zh: '显示在内容旁边的末端一侧：所选项的详情、设置、页面的标题列表、聊天等。栏里的按钮可以关闭和打开它。在小屏幕上它放进 `Drawer`：宽度不超过 760px 时；同时有 `nav` 时不超过 1056px，让竖着拿的平板也有地方放内容。',
    },
  'What `aside` is, for its button, for screen readers and for the drawer: `Details`.': {
    ja: '`aside` の名前。そのボタン、読み上げソフト、`Drawer` の題が使います。例: `Details`。',
    zh: '`aside` 的名称，供它的按钮、屏幕阅读器和 `Drawer` 的标题使用。例如 `Details`。',
  },
  'The edge of `aside` can be dragged, and moved with the arrow keys: from 240px to 640px.': {
    ja: '`aside` の端をドラッグするか矢印キーで動かして、幅を 240px から 640px のあいだで変えられます。',
    zh: '可以拖动 `aside` 的边缘，或用方向键移动它，在 240px 到 640px 之间改变宽度。',
  },
  'How wide `aside` is, in px, where the app keeps that: with `onAsideWidthChange`.': {
    ja: '`aside` の幅（px）。アプリの側で持つときに、`onAsideWidthChange` と一緒に渡します。',
    zh: '`aside` 的宽度（px）。由应用自己保存时，与 `onAsideWidthChange` 一起使用。',
  },
  'How wide it is at first: 320px.': {
    ja: '最初の幅。書かなければ 320px。',
    zh: '最初的宽度。不写时为 320px。',
  },
  'The pages, as a `NavList` or a `Sidebar`: at the side, where they stay while the content scrolls, and on a small screen in a `Drawer` behind a button.':
    {
      ja: 'ページの一覧（`NavList` か `Sidebar`）。横に出て、中身をスクロールしても残ります。小さい画面では、ボタンで開く `Drawer` に入ります。',
      zh: '页面列表（`NavList` 或 `Sidebar`）：显示在侧边，内容滚动时仍留在原处；在小屏幕上则收进由按钮打开的 `Drawer`。',
    },
  'The button of the menu is in a wide window too, and hides the pages and shows them again. `false` takes it away. With `rail` they are not hidden but become a narrow row of icons: give every item of the `NavList` an `icon`. Left out, the button is there as soon as the script of the page runs, and not on a page without one.':
    {
      ja: 'メニューのボタンが広い画面にも出ます。押すとページの一覧が隠れ、もう一度押すと戻ります。`false` にすると、このボタンが無くなります。`rail` にすると、隠れる代わりにアイコンだけの細い列になります。`NavList` のどの項目にも `icon` を付けてください。書かなければ、ページのスクリプトが動いたときにボタンが出ます。スクリプトの無いページには出ません。',
      zh: '菜单按钮在宽窗口中也会出现，按下它可以隐藏页面列表，再按一次则恢复。写 `false` 会去掉这个按钮。用 `rail` 时不隐藏，而是收成一列只有图标的窄栏：请给 `NavList` 的每一项加上 `icon`。不写时，页面的脚本运行后才出现按钮，没有脚本的页面不会出现。',
    },
  'Whether the pages are open in a wide window, where the app keeps that: with `onNavOpenChange`.':
    {
      ja: '広い画面でページの一覧が開いているかどうか。アプリの側で持つときに、`onNavOpenChange` と一緒に渡します。',
      zh: '页面列表在宽窗口中是否打开。由应用自己保存时，与 `onNavOpenChange` 一起使用。',
    },
  'Whether they are open at first, where the app does not keep that. Open unless this is `false`.':
    {
      ja: 'アプリの側で持たないときに、最初に開いているかどうか。`false` でなければ開いています。',
      zh: '应用不自己保存时，最初是否打开。不是 `false` 就是打开的。',
    },
  'What a narrow window of a computer does with the pages. They stay at the side there, and only phones, tablets and what is as narrow as a phone (480px) have a button for them. With `drawer` a computer has the button too.':
    {
      ja: 'パソコンの窓を狭くしたときの、ページの一覧の置き方。横に残り、ボタンの中に入るのは、スマホとタブレットと、スマホくらい狭い所（480px）だけです。`drawer` では、パソコンでもボタンの中に入ります。',
      zh: '电脑窗口变窄时页面列表的放置方式。列表留在侧边，只有手机、平板和与手机一样窄的地方（480px）才收进按钮。`drawer` 则在电脑上也收进按钮。',
    },
  'The edge of the pages can be dragged, and moved with the arrow keys: from 180px to 480px. With `navCollapsible` it also closes them, and opens them again from the edge of the window. On unless it is `false`.':
    {
      ja: 'ページの一覧の端をドラッグするか矢印キーで動かして、幅を 180px から 480px のあいだで変えられます。`navCollapsible` のときは、窓の端まで寄せると閉じ、窓の端から引くとまた開きます。`false` にしないかぎり有効です。',
      zh: '可以拖动页面列表的边缘，或用方向键移动它，在 180px 到 480px 之间改变宽度。有 `navCollapsible` 时，拖到窗口边缘会关闭列表，再从窗口边缘拖出则重新打开。除非设为 `false`，否则一直有效。',
    },
  'A name for this layout, such as that of the app. The browser then keeps under it which sides are open and how wide they are, for the next visit. Another app at the same address needs another name. What the app keeps itself, with `navWidth` or `navOpen`, stays with the app.':
    {
      ja: 'この枠の名前。アプリの名前などを書きます。両側の開閉と幅を、ブラウザーがこの名前で覚え、次に開いたときに戻します。同じアドレスに別のアプリがあるなら、別の名前にしてください。`navWidth` や `navOpen` でアプリの側が持つものは、アプリの値が優先されます。',
      zh: '这个布局的名称，例如应用的名称。浏览器会用这个名称记住两侧是否打开以及宽度，下次访问时恢复。同一地址下的其他应用需要用别的名称。用 `navWidth` 或 `navOpen` 由应用自己保存的内容，以应用的值为准。',
    },
  'How wide the pages are, in px, where the app keeps that: with `onNavWidthChange`.': {
    ja: 'ページの一覧の幅（px）。アプリの側で持つときに、`onNavWidthChange` と一緒に渡します。',
    zh: '页面列表的宽度（px）。由应用自己保存时，与 `onNavWidthChange` 一起使用。',
  },
  'How wide they are at first: 220px.': {
    ja: '最初の幅。書かなければ 220px。',
    zh: '最初的宽度。不写时为 220px。',
  },
  'The few main pages, as a `BottomNav`: a bar at the bottom of a narrow window, as phone apps have it. A wide window does not show it, so the same pages belong in `nav` too.':
    {
      ja: '主なページ（`BottomNav`）。スマホのアプリのように、狭い窓の下にバーで出ます。広い窓には出ないので、同じページを `nav` にも入れます。',
      zh: '几个主要页面（`BottomNav`）：像手机应用那样，在窄窗口的底部显示为一条栏。宽窗口不显示它，所以同样的页面也要放进 `nav`。',
    },
  "A link at the start of the bar that goes one level up: `{ href: '/orders', label: 'Orders' }`.":
    {
      ja: "バーの始まりに置く、1 つ上へ戻るリンク。例: `{ href: '/orders', label: 'Orders' }`",
      zh: "放在栏开头、回到上一级的链接：`{ href: '/orders', label: 'Orders' }`。",
    },
  'The pages at the side were opened or closed. Called with whether they are open now.': {
    ja: '横のページの一覧が開いたか閉じました。今開いているかを渡します。',
    zh: '侧边的页面列表已打开或关闭。传入现在是否打开。',
  },
  'The edge was moved. Called with the width in pixels.': {
    ja: '境目が動きました。幅をピクセルで渡します。',
    zh: '移动了边缘。传入以像素为单位的宽度。',
  },
};
