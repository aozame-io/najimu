/** The descriptions of the props in commentTypes of files. */
export default {
  'The comments on a file, for the `comments` of a viewer. What is left out cannot be done: with `threads` alone they can only be read. Each function may return a promise: until it is over the buttons wait, and if it is rejected the viewer says so and keeps what was written.':
    {
      ja: 'ファイルへのコメント。ビューアーの `comments` に渡します。省いた関数の操作はできず、`threads` だけなら読むだけになります。どの関数も Promise を返せます。終わるまでボタンは待ち、拒否されると、ビューアーは失敗を知らせて書いた文章を残します。',
      zh: '对文件的评论，用于查看器的 `comments`。省略的函数对应的操作无法进行：只有 `threads` 时，评论只能阅读。每个函数都可以返回 Promise：完成之前按钮会等待；如果被拒绝，查看器会说明失败，并保留已写的文字。',
    },
};
