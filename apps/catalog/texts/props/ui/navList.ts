/** The descriptions of the props in navList of ui. */
export default {
  'Pages with an `href`, folders of pages with an `id` in place of it, and with `section` the pages under a small heading.':
    {
      ja: 'ページには `href` を書きます。ページをまとめるフォルダには、代わりに `id` を書きます。`section` を付けると、小さい見出しの下に並びます。',
      zh: '页面写 `href`；归拢页面的文件夹改写 `id`；加上 `section`，页面就排在一个小标题下面。',
    },
  'What has pages below it can be opened and closed, and the arrow keys go through the list. The way to the page that is shown opens by itself.':
    {
      ja: '下にページのある項目を開閉でき、矢印キーで一覧の中を動けます。開いているページまでの道は自動で開きます。',
      zh: '下面有页面的项可以展开和收起，并能用方向键在列表中移动。通往当前页面的各级会自动展开。',
    },
  'The ids of what is open, where the app keeps that: with `onExpand`. The `href` is the id of a page.':
    {
      ja: '開いているものの id。アプリの側で持つときに、`onExpand` と一緒に渡します。ページの id は `href` です。',
      zh: '已展开项的 id。由应用自己保存时，与 `onExpand` 一起使用。页面的 id 就是它的 `href`。',
    },
  'The ids of what is open at first. Left out, the sections are.': {
    ja: '最初に開いているものの id。書かなければ、見出しだけが開いています。',
    zh: '最初展开的项的 id。不写时只展开各个小标题。',
  },
  'Gets the ids of all that is open then.': {
    ja: '開閉したあとに開いているもの全部の id を受け取ります。',
    zh: '接收展开或收起之后所有已展开项的 id。',
  },
  'A name for this list. The browser then keeps under it what was opened and closed, for the next visit. Not with `expanded`, which the app keeps.':
    {
      ja: 'この一覧の名前。開閉したものを、ブラウザーがこの名前で覚え、次に開いたときに戻します。アプリの側で持つ `expanded` を渡したときは使いません。',
      zh: '这个列表的名称。浏览器会用它记住展开和收起的状态，下次访问时恢复。传入由应用保存的 `expanded` 时不使用。',
    },
  'Only the pages that fit these words, and what they are in. The search of a `Sidebar` does it by itself.':
    {
      ja: 'この言葉に合うページと、それを含むまとまりだけを見せます。`Sidebar` の検索では自動で渡ります。',
      zh: '只显示与这些词相符的页面以及它们所在的分组。`Sidebar` 的搜索会自动传入。',
    },
  'The name of the list, for screen readers: `Pages`.': {
    ja: '一覧の名前。読み上げソフトが使います。例: `Pages`。',
    zh: '列表的名称，供屏幕阅读器使用。例如 `Pages`。',
  },
  'Only the icons, with the titles as their names and tooltips, and without the pages below others. An item without an icon shows its first letter. Inside an `AppLayout` that folds its pages (`navCollapsible="rail"`) this happens by itself.':
    {
      ja: 'アイコンだけを見せます。題はアイコンの名前とツールチップになり、下の階層のページは出ません。アイコンの無い項目は、題の最初の 1 文字を見せます。ページを畳む `AppLayout`（`navCollapsible="rail"`）の中では、自動でこの形になります。',
      zh: '只显示图标。标题成为图标的名称和提示，下一级的页面不显示。没有图标的项显示标题的第一个字。在会收起页面列表的 `AppLayout`（`navCollapsible="rail"`）中，会自动变成这种形式。',
    },
};
