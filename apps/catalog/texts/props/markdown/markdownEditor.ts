/** The descriptions of the props in markdownEditor of markdown. */
export default {
  'The id of the text field, for a `<label>`. A `FormField` gives it: `(control) => <MarkdownEditor {...control} />`.':
    {
      ja: '文字の欄の id。`<label>` が指します。`FormField` の中では `(control) => <MarkdownEditor {...control} />` と書けば渡されます。',
      zh: '文本框的 id，供 `<label>` 使用。`FormField` 会给出它：`(control) => <MarkdownEditor {...control} />`。',
    },
  'The name for screen readers, where no `<label>` or `FormField` names the field.': {
    ja: 'スクリーンリーダーが読む名前。`<label>` や `FormField` で名前を付けないときに書きます。',
    zh: '供屏幕阅读器使用的名称，用于没有 `<label>` 或 `FormField` 为文本框命名的情况。',
  },
  'Marks a text that cannot be used, for the eye and for screen readers.': {
    ja: '使えない文章だと、見た目とスクリーンリーダーの両方に示します。',
    zh: '标记无法使用的文本，对视觉和屏幕阅读器都有效。',
  },
  'The name the text is sent under in a `<form>`.': {
    ja: '`<form>` で文章を送るときの名前。',
    zh: '文本在 `<form>` 中提交时使用的名称。',
  },
  'The Markdown, kept by the app. Left out, the editor keeps it, beginning with `defaultValue`.': {
    ja: 'アプリが持つ Markdown の文章。省くとエディターが持ち、`defaultValue` から始まります。',
    zh: '由应用保存的 Markdown。省略时由编辑器保存，从 `defaultValue` 开始。',
  },
  'Called with the whole text at every change: typing, a button, a shortcut.': {
    ja: '文章が変わるたびに、文章の全体を渡して呼ばれます。入力でも、ボタンでも、ショートカットでも呼ばれます。',
    zh: '每次更改时以全文调用：输入、按钮、快捷键。',
  },
  'How many lines high the field is at first. The user can drag it higher.': {
    ja: '欄の最初の高さを行数で書きます。使う人は引っ張って高くできます。',
    zh: '文本框最初的高度（行数）。用户可以把它拖得更高。',
  },
  'The text can be read, selected and previewed, and not changed.': {
    ja: '文章を読む、選ぶ、プレビューで見ることはできますが、変えられません。',
    zh: '文本可以阅读、选择和预览，但不能更改。',
  },
  '`false` leaves out the button that shows the text as it will be read.': {
    ja: '`false` にすると、文章が読まれるときの見た目を出すボタンがなくなります。',
    zh: '`false` 时不显示按阅读效果显示文本的按钮。',
  },
  'How the preview reads the text: the props of `Markdown`, the same as where the text is shown later.':
    {
      ja: 'プレビューが文章をどう読むか。`Markdown` の props を、あとで文章を表示する場所と同じに書きます。',
      zh: '预览如何读取文本：`Markdown` 的 props，与之后显示文本的地方相同。',
    },
  'Other words for the buttons. Left out, they are English, Japanese or Chinese by the locale.': {
    ja: 'ボタンの言葉を差し替えます。省くと、ロケールに合わせて英語、日本語、中国語のどれかになります。',
    zh: '按钮的其他文字。省略时按区域设置使用英语、日语或中文。',
  },
  'The Markdown at first, where the app does not keep it.': {
    ja: 'はじめに入っている Markdown。アプリが値を持たないときに使います。',
    zh: '初始的 Markdown，用于应用不保存值时。',
  },
};
