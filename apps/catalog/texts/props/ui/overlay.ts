/** The descriptions of the props in overlay of ui. */
export default {
  'What is in it. A function gets what closes it: `(close) => <Button onClick={close}>Done</Button>`. It is not called before the panel opens for the first time.':
    {
      ja: '中身。関数を書くと、閉じるための関数を受け取れます。例: `(close) => <Button onClick={close}>Done</Button>`。関数は、初めて開くときまで呼ばれません。',
      zh: '其中的内容。写成函数时，会得到用于关闭它的函数：`(close) => <Button onClick={close}>Done</Button>`。在面板第一次打开之前，不会调用这个函数。',
    },
  'Highlights the button while something in it is in effect: a filter that is on. Only eyes see that, so say it in the `label` too: `Filter (2)`.':
    {
      ja: '中の何かが効いている間、ボタンを目立たせます。絞り込みがかかっているときなどです。目で見る人にしか伝わらないので、`Filter (2)` のように `label` にも書いてください。',
      zh: '其中有内容生效时（例如正在筛选），突出显示按钮。这只有看得见的人才能知道，所以也请写进 `label`：`Filter (2)`。',
    },
  'Opens and closes it from the app, for a shortcut: the focus goes to the first control in it. Give it `onOpenChange` too, and keep what that says. Left out, only the button opens it.':
    {
      ja: 'アプリから開け閉めします。ショートカットで開くときに使い、フォーカスは中の最初の部品に移ります。`onOpenChange` も渡し、その値を持っておいてください。省くとボタンだけで開きます。',
      zh: '由应用打开和关闭，例如用快捷键打开，焦点会移到其中的第一个控件。请同时传入 `onOpenChange` 并保存它给出的值。省略时只能用按钮打开。',
    },
  'Told when the user opens or closes it, not when `open` does.': {
    ja: '使う人が開け閉めしたときに呼ばれます。`open` で変えたときは呼ばれません。',
    zh: '用户打开或关闭时调用。通过 `open` 改变时不会调用。',
  },
  'The name of the panel.': { ja: '面の名前。', zh: '面板的名称。' },
  'A few words more. Nothing that the user has to know: touch screens may not show it.': {
    ja: '短い補足。タッチ画面では出ないことがあるので、知らないと困ることは書きません。',
    zh: '补充的几个字。触摸屏可能不显示，所以不要写用户必须知道的内容。',
  },
  'Draws the control: `(control) => <Button {...control}>Save</Button>`.': {
    ja: '部品を描きます。例: `(control) => <Button {...control}>Save</Button>`',
    zh: '绘制控件：`(control) => <Button {...control}>Save</Button>`。',
  },
  'A preview of what the link leads to: a person, a page. Nothing that is only here, and nothing to press: a touch screen does not show it, and a screen reader goes on to the link.':
    {
      ja: 'リンク先の予告。人やページのあらましを書きます。ここにしか無いことと、押すものは入れません。タッチの画面には出ず、読み上げソフトはそのままリンクへ進みます。',
      zh: '链接所指内容的预览：一个人、一个页面。不要放只在这里才有的内容，也不要放可点击的东西：触摸屏不会显示它，屏幕阅读器会直接进入链接。',
    },
  'The side of the link that the card lines up with.': {
    ja: 'カードをリンクのどちら側にそろえるか。',
    zh: '卡片与链接的哪一侧对齐。',
  },
  'The link, or the name that the card says more about.': {
    ja: 'リンク。または、カードが詳しく説明する名前。',
    zh: '链接，或者卡片要进一步说明的名称。',
  },
  'Which side of the button the panel lines up with.': {
    ja: 'パネルをボタンのどちら側にそろえるか。',
    zh: '面板与按钮的哪一侧对齐。',
  },
};
