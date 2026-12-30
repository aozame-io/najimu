/** The descriptions of the props in markdown of markdown. */
export default {
  'The Markdown: CommonMark with the tables, task lists, ~~strikethrough~~ and bare links of GitHub.':
    {
      ja: 'Markdown の文章。CommonMark に、GitHub の表、タスクリスト、~~打ち消し線~~、記号なしのリンクを足したものを読みます。',
      zh: 'Markdown 文本：CommonMark，加上 GitHub 的表格、任务列表、~~删除线~~和不加标记的链接。',
    },
  'The level a `#` gets in a page that has its own `<h1>`: with `2`, `#` is an `<h2>`. None goes past `<h6>`.':
    {
      ja: '自分の `<h1>` があるページの中で `#` が何番目の見出しになるか。`2` なら `#` は `<h2>` です。`<h6>` より下にはなりません。',
      zh: '在已有自己的 `<h1>` 的页面中，`#` 得到的级别：为 `2` 时，`#` 是 `<h2>`。不会超过 `<h6>`。',
    },
  'Every line end in a paragraph is a line break, as in a comment on GitHub or a chat.': {
    ja: '段落の中の改行を全部そのまま改行にします。GitHub のコメントやチャットと同じです。',
    zh: '段落中的每个换行都是换行，就像 GitHub 的评论或聊天中那样。',
  },
  '`false` loads no pictures: each is a link with its description. For a text from a stranger, who would learn who opened it.':
    {
      ja: '`false` にすると画像を読み込まず、画像はその説明のリンクになります。知らない人の文章に使います。画像を読み込むと、誰が開いたかがその人に伝わるからです。',
      zh: '`false` 不加载任何图片：每张图片都是带有其描述的链接。用于陌生人写的文本，否则对方会知道谁打开了它。',
    },
  'Links open in a new tab.': {
    ja: 'リンクを新しいタブで開きます。',
    zh: '链接在新标签页中打开。',
  },
  'Draws a block of code, such as with the `CodeViewer` of `@najimu/code`. Left out, or when it returns nothing, the block has one color. Keep it outside of your component, so that the text is not drawn anew each time.':
    {
      ja: 'コードのブロックを描く関数。`@najimu/code` の `CodeViewer` などを使います。省いたときと何も返さないときは 1 色です。毎回描き直さないように、部品の外に置きます。',
      zh: '绘制代码块的函数，例如使用 `@najimu/code` 的 `CodeViewer`。省略或没有返回内容时，代码块为单色。请放在组件外面，以免每次都重新绘制文本。',
    },
};
