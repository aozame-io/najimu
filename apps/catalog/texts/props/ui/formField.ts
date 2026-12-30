/** The descriptions of the props in formField of ui. */
export default {
  'How many characters fit, counted as `maxLength` of HTML does. The count stands below the field. Nothing is cut off: a longer text stays, is marked as wrong, and stops the form.':
    {
      ja: '入る文字数。HTML の `maxLength` と同じ数え方です。欄の下に今の文字数が出ます。長すぎる文は切らずに残し、間違いの印を付けて、フォームの送信を止めます。',
      zh: '可容纳的字符数，计数方式与 HTML 的 `maxLength` 相同。当前字符数显示在输入框下方。过长的文字不会被截断，而是保留并标记为错误，同时阻止表单提交。',
    },
  'Has to be filled in: `Required` stands after the label. A text says it in other words.': {
    ja: '必ず入れる欄。ラベルの後ろに「必須」と出ます。文字を渡すと、その言葉になります。',
    zh: '必须填写：标签后面显示“必填”。传入文字时改用该文字。',
  },
  'Draws the control: `(control) => <TextField {...control} name="title" />`.': {
    ja: '入力欄を描きます。例: `(control) => <TextField {...control} name="title" />`',
    zh: '绘制控件：`(control) => <TextField {...control} name="title" />`。',
  },
  'The id of the control. Left out, it gets one of its own.': {
    ja: '入力欄の id。省くと自動で付きます。',
    zh: '控件的 id。省略时会自动生成。',
  },
  'What to write, before the user gets it wrong.': {
    ja: '間違える前に読んでほしい、書き方の説明。',
    zh: '在用户出错之前，说明该怎么填写。',
  },
  'Why the value cannot be used, and what to do. It marks the control as invalid.': {
    ja: 'その値が使えない理由と、どうすればよいか。入力欄にも誤りの印が付きます。',
    zh: '这个值为什么不能用，以及该怎么办。控件会被标记为无效。',
  },
  'The name of the field, above it.': { ja: '欄の上に出る名前。', zh: '显示在字段上方的名称。' },
};
