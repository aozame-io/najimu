/** The descriptions of the props in inlineEdit of ui. */
export default {
  'What the text is, for screen readers: `Title`.': {
    ja: '何の文字か。読み上げソフト用です。例: `Title`',
    zh: '这段文字是什么，供屏幕阅读器使用：`Title`。',
  },
  'Told the new text on Enter and when the focus leaves the field. Not on Escape, nor when nothing changed.':
    {
      ja: 'Enter を押したときと、欄からフォーカスが出たときに、新しい文字が渡されます。Escape のときと、何も変わっていないときは呼ばれません。',
      zh: '按 Enter 或焦点离开输入框时，会收到新的文字。按 Escape 或没有改动时不会调用。',
    },
  'Shown while there is no text: `Add a title`.': {
    ja: '文字が無い間に出す言葉。例: `Add a title`',
    zh: '没有文字时显示的内容：`Add a title`。',
  },
  'The name of the button that starts it: `(label) => "Edit " + label`.': {
    ja: '編集を始めるボタンの名前。例: `(label) => "Edit " + label`',
    zh: '开始编辑的按钮的名称：`(label) => "Edit " + label`。',
  },
  'The new text is being saved: it shows already, and cannot be changed until that is over.': {
    ja: '新しい文字を保存している途中です。新しい文字がもう出ていて、終わるまで変えられません。',
    zh: '正在保存新的文字：它已经显示出来，结束之前不能修改。',
  },
  'Why it could not be saved, for the user. `value` shows again, and the field starts with the text that was not saved.':
    {
      ja: '保存できなかった理由を、使う人に伝える文。`value` の表示に戻り、欄は保存できなかった文字から始まります。',
      zh: '没有保存成功的原因，写给用户看。会重新显示 `value`，输入框从没有保存成功的文字开始。',
    },
  'The text as it is saved.': { ja: '保存してある文。', zh: '已保存的文字。' },
};
