/** The descriptions of the props in settingRow of ui. */
export default {
  'What the setting is, in a few words.': {
    ja: '何の設定かを短い言葉で書きます。',
    zh: '用几个词说明这是什么设置。',
  },
  'What it changes, and for whom, below the title.': {
    ja: '何が、だれにとって変わるか。題名の下に出ます。',
    zh: '会改变什么、影响谁，显示在标题下方。',
  },
  'At the end of the row: a `Button`, a `Badge`. A control that needs a label is drawn by a function, and the title becomes its label: `(control) => <Switch {...control} />`.':
    {
      ja: '行の終わりに置くもの。`Button` や `Badge` など。ラベルの要る操作は関数で描き、題名がそのラベルになります。例: `(control) => <Switch {...control} />`',
      zh: '放在行尾的内容，例如 `Button`、`Badge`。需要标签的控件用函数绘制，标题会成为它的标签，例如 `(control) => <Switch {...control} />`。',
    },
  'The control goes below the text and takes the whole width: a text field, a list of choices.': {
    ja: '操作を文の下に置き、幅いっぱいに広げます。入力欄や選択肢の一覧に使います。',
    zh: '控件位于文字下方并占满整个宽度，用于文本框或选项列表。',
  },
  'Whether something is changed and not saved. The bar is on the page only then.': {
    ja: '保存していない変更があるかどうか。帯がページに出るのはそのときだけです。',
    zh: '是否有尚未保存的更改。只有这时提示条才会出现在页面上。',
  },
  'What the bar says: `You have unsaved changes`.': {
    ja: '帯に出す文。省くと `You have unsaved changes` です。',
    zh: '提示条显示的文字，默认为 `You have unsaved changes`。',
  },
  'Called by the button that saves. Left out, the button sends the form the bar is in, or `form`.':
    {
      ja: '保存のボタンが呼びます。省くと、ボタンは帯が入っているフォームか `form` のフォームを送ります。',
      zh: '由保存按钮调用。省略时，按钮会提交提示条所在的表单，或 `form` 指定的表单。',
    },
  'Called by the button that puts the saved values back.': {
    ja: '保存してある値に戻すボタンが呼びます。',
    zh: '由恢复已保存值的按钮调用。',
  },
  'The id of the form the button sends, where the bar is not inside it.': {
    ja: '帯がフォームの外にあるときに、ボタンが送るフォームの id。',
    zh: '提示条不在表单内时，按钮要提交的表单的 id。',
  },
  'While it is saved: the button that saves waits, and the other one cannot be pressed.': {
    ja: '保存している間に付けます。保存のボタンは待っている表示になり、もう 1 つのボタンは押せません。',
    zh: '保存期间使用：保存按钮显示为等待状态，另一个按钮无法按下。',
  },
  'Why it could not be saved, in place of the text. It is read at once.': {
    ja: '保存できなかった理由。帯の文の代わりに出て、すぐに読み上げられます。',
    zh: '未能保存的原因，代替原来的文字显示，并会立即朗读。',
  },
  'The name of the button that saves: `Save`.': {
    ja: '保存のボタンの名前。省くと `Save` です。',
    zh: '保存按钮的名称，默认为 `Save`。',
  },
  'The name of the button that puts the saved values back: `Reset`.': {
    ja: '保存してある値に戻すボタンの名前。省くと `Reset` です。',
    zh: '恢复已保存值的按钮的名称，默认为 `Reset`。',
  },
};
