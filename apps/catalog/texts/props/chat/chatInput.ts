/** The descriptions of the props in chatInput of chat. */
export default {
  'What the field is, for screen readers: `Message`.': {
    ja: '何の欄か。読み上げソフト用です。例: `Message`',
    zh: '这个输入框是什么，供屏幕阅读器使用：`Message`。',
  },
  'Told the text, without the space around it, on Enter and on the button. The field is emptied. Not told for an empty text, unless there are `attachments`.':
    {
      ja: 'Enter を押したときとボタンを押したときに、前後の空白を除いた文字が渡されます。欄は空になります。文字が空のときは呼ばれません。`attachments` があるときは空でも呼ばれます。',
      zh: '按 Enter 或按钮时，会收到去掉首尾空白的文字，输入框随即清空。文字为空时不会调用，除非有 `attachments`。',
    },
  'The text, where the app keeps it: for a draft, or to fill it from a suggestion.': {
    ja: '文字。アプリの側で持つときに渡します。下書きを残すときや、提案から欄に入れるときに使います。',
    zh: '文字，由应用保存时传入：用于草稿，或用建议填入输入框。',
  },
  'Told every change of the text. With `value`, also the empty text after a message is sent.': {
    ja: '文字が変わるたびに渡されます。`value` があるときは、送ったあとの空の文字も渡されます。',
    zh: '文字每次变化时都会收到。有 `value` 时，发送后的空文字也会收到。',
  },
  'A reply is coming in: nothing is sent, and with `onStop` the button stops the reply.': {
    ja: '返事が届いている途中です。この間は送れません。`onStop` があると、ボタンは返事を止めるボタンになります。',
    zh: '回复正在到达：此时不会发送；有 `onStop` 时，按钮用来停止回复。',
  },
  '`enter`: Enter sends and Shift+Enter is a new line. `mod-enter`: Enter is a new line and Ctrl or ⌘ with Enter sends, for long texts. On a phone Enter is always a new line.':
    {
      ja: '`enter`: Enter で送り、Shift+Enter で改行します。`mod-enter`: Enter で改行し、Ctrl か ⌘ と Enter で送ります。長い文章に向きます。スマートフォンでは Enter はいつも改行です。',
      zh: '`enter`：按 Enter 发送，Shift+Enter 换行。`mod-enter`：按 Enter 换行，Ctrl 或 ⌘ 加 Enter 发送，适合长文本。在手机上 Enter 始终是换行。',
    },
  'Told the files that are chosen with the button, pasted or dropped. With it, the button shows.': {
    ja: 'ボタンで選んだファイル、貼り付けたファイル、ドロップしたファイルが渡されます。これがあるとボタンが出ます。',
    zh: '会收到用按钮选择、粘贴或拖放的文件。有它时才显示按钮。',
  },
  'The kinds of files, as in HTML: `image/*,.pdf`.': {
    ja: 'ファイルの種類。HTML と同じ書き方です。例: `image/*,.pdf`',
    zh: '文件的种类，写法与 HTML 相同：`image/*,.pdf`。',
  },
  'What is attached and not yet sent, above the field: `ChatAttachment`s.': {
    ja: '添付して、まだ送っていないもの。欄の上に出ます。`ChatAttachment` を渡します。',
    zh: '已添加但尚未发送的附件，显示在输入框上方：传入 `ChatAttachment`。',
  },
  'More buttons beside the one for files: a microphone, a menu.': {
    ja: 'ファイルのボタンの横に置く、ほかのボタン。マイクやメニューなど。',
    zh: '文件按钮旁边的其他按钮：麦克风、菜单。',
  },
  'The names of the buttons: `Send`, `Stop`, `Attach files`.': {
    ja: 'ボタンの名前。例: `Send`、`Stop`、`Attach files`',
    zh: '按钮的名称：`Send`、`Stop`、`Attach files`。',
  },
  'The button was pressed that stops the reply.': {
    ja: '返答を止めるボタンが押されました。',
    zh: '按下了停止回复的按钮。',
  },
  'The name of the button that stops the reply.': {
    ja: '返答を止めるボタンの名前。',
    zh: '停止回复的按钮的名称。',
  },
  'The name of the button for files.': {
    ja: 'ファイルを付けるボタンの名前。',
    zh: '添加文件的按钮的名称。',
  },
};
