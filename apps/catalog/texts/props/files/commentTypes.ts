/** The descriptions of the props in commentTypes of files. */
export default {
  'The comments on a file, for the `comments` of a viewer. What is left out cannot be done: with `threads` alone they can only be read. Each function may return a promise: until it is over the buttons wait, and if it is rejected the viewer says so and keeps what was written.':
    {
      ja: 'ファイルへのコメント。ビューアーの `comments` に渡します。省いた関数の操作はできず、`threads` だけなら読むだけになります。どの関数も Promise を返せます。終わるまでボタンは待ち、拒否されると、ビューアーは失敗を知らせて書いた文章を残します。',
      zh: '对文件的评论，用于查看器的 `comments`。省略的函数对应的操作无法进行：只有 `threads` 时，评论只能阅读。每个函数都可以返回 Promise：完成之前按钮会等待；如果被拒绝，查看器会说明失败，并保留已写的文字。',
    },
  'Tells the threads apart.': { ja: 'スレッドを見分けるもの。', zh: '用来区分各个讨论串。' },
  'Tells the entries apart.': { ja: '書き込みを見分けるもの。', zh: '用来区分各条内容。' },
  'What in the file it is about.': {
    ja: 'ファイルのどこについてのコメントか。',
    zh: '针对文件中的哪个位置。',
  },
  'The comments, one thread for each place.': {
    ja: 'コメント。場所ごとに 1 つのスレッドです。',
    zh: '评论，每个位置一个讨论串。',
  },
  'Somebody replied to a thread. Save it and add it to its `entries`.': {
    ja: 'だれかがスレッドに返信しました。保存して `entries` に足します。',
    zh: '有人回复了讨论串。请保存并加入它的 `entries`。',
  },
  'Somebody commented on a place. Save it and add a thread.': {
    ja: 'ある場所にコメントが付きました。保存して、スレッドを足します。',
    zh: '有人评论了某个位置。请保存并添加讨论串。',
  },
  'A thread was dealt with, or with `false` opened again.': {
    ja: 'スレッドが解決しました。`false` なら、また開きました。',
    zh: '讨论串已解决；为 `false` 时表示重新打开。',
  },
  'The person changed a text of their own.': {
    ja: '自分の書いた文を直しました。',
    zh: '用户修改了自己写的内容。',
  },
  'The person deleted a text of their own. Without its first text, a thread is best deleted whole.':
    {
      ja: '自分の書いた文を消しました。最初の文が消えたスレッドは、丸ごと消すのがおすすめです。',
      zh: '用户删除了自己写的内容。首条内容被删除时，最好删除整个讨论串。',
    },
  'Who can be mentioned with `@`, those who wrote last first.': {
    ja: '`@` で呼べる人。最近書いた人から順に並べます。',
    zh: '可以用 `@` 提及的人，最近发言的排在前面。',
  },
  'The comment, and the replies to it in order.': {
    ja: '最初のコメントと、それへの返信。順番に並べます。',
    zh: '评论及其回复，按顺序排列。',
  },
  'Dealt with: it leaves the file and is kept under `Resolved`.': {
    ja: '解決済み。ファイルから印が消え、`Resolved` の下に残ります。',
    zh: '已解决：从文件中移除，保留在 `Resolved` 下。',
  },
  'Who wrote it.': { ja: '書いた人の名前。', zh: '作者的名称。' },
  'Plain text. Addresses in it become links, and the `people` mentioned with `@` stand out.': {
    ja: 'ただの文字。アドレスはリンクになり、`@` で呼んだ `people` は目立ちます。',
    zh: '纯文本。其中的地址会变成链接，用 `@` 提及的 `people` 会突出显示。',
  },
  'Their picture.': { ja: '書いた人の写真。', zh: '作者的头像。' },
  'When: a `Date`, a time in milliseconds, or text that `Date` reads (ISO 8601).': {
    ja: '日時。`Date`、ミリ秒、または `Date` が読める文字（ISO 8601）。',
    zh: '时间：`Date`、毫秒数，或 `Date` 能读取的文字（ISO 8601）。',
  },
  'It was changed after it was sent.': { ja: '送った後に直しました。', zh: '发送后修改过。' },
  'Written by the person at the screen, who can change and delete it.': {
    ja: '画面を見ている本人が書いた物。直したり消したりできます。',
    zh: '由当前用户所写，可以修改和删除。',
  },
};
