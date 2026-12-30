/** The descriptions of the props in chatAssistant of chat. */
export default {
  'What it does, in words: `Search the web`.': {
    ja: '何をするかを言葉で書きます。例は `Search the web`。',
    zh: '用文字说明它做什么：`Search the web`。',
  },
  'What it is called with, in short, beside the name: the words of a search, the name of a file.': {
    ja: '何を渡して呼んだかを短く書きます。名前の横に出ます。検索の言葉やファイルの名前など。',
    zh: '简短地写出调用时传入的内容，显示在名称旁：搜索词、文件名等。',
  },
  'Says the state in place of `Running`, `Done`, `Failed`, `Waiting for your answer`, `Not run`.': {
    ja: '`Running`、`Done`、`Failed`、`Waiting for your answer`、`Not run` の代わりに出す状態の言葉。',
    zh: '代替 `Running`、`Done`、`Failed`、`Waiting for your answer`、`Not run` 显示的状态文字。',
  },
  'An icon in place of the check mark that it shows once it is `done`.': {
    ja: '`done` のときに出るチェックマークの代わりに出すアイコン。',
    zh: '代替 `done` 时显示的对勾的图标。',
  },
  'While it is `waiting`, what is asked, above the buttons: `Send this email to Mio?`': {
    ja: '`waiting` の間、ボタンの上に出す質問。例は `Send this email to Mio?`。',
    zh: '处于 `waiting` 时显示在按钮上方的问题：`Send this email to Mio?`',
  },
  'With these, a `waiting` tool shows the buttons. The app then sets the next `state`.': {
    ja: 'これを渡すと `waiting` のツールにボタンが出ます。押されたあとの `state` はアプリが決めます。',
    zh: '传入后，`waiting` 的工具会显示按钮。之后的 `state` 由应用设置。',
  },
  'Whether what went in and what came out starts open.': {
    ja: '渡したものと返ってきたものを始めから開いておくか。',
    zh: '传入和返回的内容是否一开始就展开。',
  },
  'What went in and what came out, folded away: a `CodeBlock`, a `Table`, a picture.': {
    ja: '渡したものと返ってきたもの。折りたたんであります。`CodeBlock`、`Table`、画像など。',
    zh: '传入和返回的内容，默认折叠：`CodeBlock`、`Table`、图片等。',
  },
  'What the assistant thought. Text, or what the app draws from Markdown.': {
    ja: 'アシスタントが考えたこと。文字か、アプリが Markdown から描いたもの。',
    zh: '助手的思考内容。可以是文本，也可以是应用由 Markdown 绘制的内容。',
  },
  'The line that opens it: `Thought for 8 seconds`. Without it, `Thinking` while it comes in and `Thought process` after.':
    {
      ja: '押すと開く行の文字。例は `Thought for 8 seconds`。渡さなければ、届いている間は `Thinking`、そのあとは `Thought process`。',
      zh: '点击后展开的那一行文字：`Thought for 8 seconds`。不传时，接收过程中显示 `Thinking`，之后显示 `Thought process`。',
    },
  'It is still coming in: it is open, and closes when this is over, unless the person chose.': {
    ja: 'まだ届いている途中。開いていて、届き終わると閉じます。使う人が自分で開け閉めしたあとは、そのままにします。',
    zh: '内容仍在接收：保持展开，接收结束后收起；如果用户自己展开或收起过，则保持不变。',
  },
  'Whether it starts open.': { ja: '始めから開いておくか。', zh: '是否一开始就展开。' },
  'How far a tool is. `waiting`: it runs only after the person allows it.': {
    ja: 'ツールがどこまで進んだか。`waiting` は使う人が許可してから動きます。',
    zh: '工具进行到哪一步。`waiting`：用户允许后才运行。',
  },
  'The pages, in the order of the numbers that the answer uses for them.': {
    ja: '答えのもとになったページ。答えの中で使う番号の順に並べます。',
    zh: '答案所依据的页面，按答案中使用的编号排列。',
  },
  'The line that opens them, in place of `3 sources`.': {
    ja: '押すと開く行に、`3 sources` の代わりに出す文字。',
    zh: '点击后展开的那一行文字，代替 `3 sources`。',
  },
  'Links open in a new tab, so that the conversation stays.': {
    ja: 'リンクを新しいタブで開き、会話を残します。',
    zh: '在新标签页中打开链接，让对话保留。',
  },
  'The person said no to a `waiting` tool.': {
    ja: '`waiting` のツールを、利用者が断りました。',
    zh: '用户拒绝了处于 `waiting` 的工具。',
  },
  'The name of the button that allows it.': {
    ja: '許可するボタンの名前。',
    zh: '允许按钮的名称。',
  },
  'The name of the button that says no.': { ja: '断るボタンの名前。', zh: '拒绝按钮的名称。' },
  'The title of the page or the file.': {
    ja: 'ページやファイルの題名。',
    zh: '页面或文件的标题。',
  },
  'Whether the list is open at first.': {
    ja: '一覧をはじめから開いておくか。',
    zh: '列表一开始是否展开。',
  },
  'Where it is. Only an address of the web or of the site itself becomes a link.': {
    ja: '出典の場所。リンクになるのは、Web のアドレスかサイト自身のアドレスだけです。',
    zh: '来源的位置。只有网页地址或本站地址才会变成链接。',
  },
  'The name of the site, after the title: `example.com`.': {
    ja: 'サイトの名前。題の後ろに出ます。`example.com` など。',
    zh: '网站名称，显示在标题之后：`example.com`。',
  },
};
