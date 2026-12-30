/** The descriptions of the props in richTextEditor of markdown. */
export default {
  'The id of the field. A `FormField` gives it, and names the field: `(control) => <RichTextEditor {...control} />`.':
    {
      ja: '欄の id。`FormField` の中では `(control) => <RichTextEditor {...control} />` と書けば渡され、欄に名前も付きます。',
      zh: '编辑框的 id。`FormField` 会给出它，并为编辑框命名：`(control) => <RichTextEditor {...control} />`。',
    },
  'The name for screen readers, where no `FormField` names the field.': {
    ja: 'スクリーンリーダーが読む名前。`FormField` で名前を付けないときに書きます。',
    zh: '供屏幕阅读器使用的名称，用于没有 `FormField` 为编辑框命名的情况。',
  },
  'Called with the whole text as Markdown at every change.': {
    ja: '文章が変わるたびに、文章の全体を Markdown で渡して呼ばれます。',
    zh: '每次更改时以 Markdown 形式的全文调用。',
  },
  'How many lines high the field is at least. It grows with the text.': {
    ja: '欄のいちばん低い高さを行数で書きます。文章が増えると欄も高くなります。',
    zh: '编辑框的最小高度（行数）。它会随文本增高。',
  },
  'The text can be read and selected, and not changed.': {
    ja: '文章を読むことと選ぶことはできますが、変えられません。',
    zh: '文本可以阅读和选择，但不能更改。',
  },
};
