/** The descriptions of the props in modals of ui. */
export default {
  'Whether it is open, where the app keeps that: before leaving a page, or from the item of a menu. As in `Dialog`, with `onClose={() => setOpen(false)}`.':
    {
      ja: '開いているか。ページを離れる前やメニューの項目から開くなど、アプリが持つときに書きます。`Dialog` と同じく、`onClose={() => setOpen(false)}` も書きます。',
      zh: '是否打开，用于应用自己保存时：在离开页面之前或从菜单项打开。与 `Dialog` 相同，请同时写 `onClose={() => setOpen(false)}`。',
    },
  'It was closed, whatever the answer was. Not called when the app closes it with `open`.': {
    ja: '答えが何でも、閉じたときに呼ばれます。アプリが `open` で閉じたときは呼ばれません。',
    zh: '关闭时调用，无论回答是什么。应用用 `open` 关闭时不调用。',
  },
  'The user said no: with the button, with Escape, or with the back of a phone.': {
    ja: '使う人がやめたときに呼ばれます。ボタンでも、Escape でも、スマートフォンの「戻る」でも同じです。',
    zh: '用户放弃时调用：用按钮、Escape 或手机的返回。',
  },
  'What was confirmed is under way: the dialog stays, and nothing in it can be pressed. Once it is over the dialog closes by itself, or stays when there is an `error`. Say it in `onConfirm`, before anything is waited for: a dialog that is confirmed with nothing under way closes at once.':
    {
      ja: '確かめたことが進んでいる間 `true` にします。ダイアログは開いたままで、中のものは押せません。終わると自分で閉じ、`error` があれば開いたままです。`onConfirm` の中で、何かを待ち始める前に `true` にします。何も進んでいなければ、すぐに閉じます。',
      zh: '所确认的事正在进行：对话框保持打开，里面的内容都不能按。结束后自行关闭，有 `error` 时保持打开。请在 `onConfirm` 中、开始等待之前设置：没有正在进行的事时，确认后立即关闭。',
    },
  'The question, with what it is about: `Delete “Report”?`.': {
    ja: '何についてかが分かる質問。例: `Delete “Report”?`',
    zh: '说明针对什么的问题：`Delete “Report”?`。',
  },
  'What happens, and whether it can be undone.': {
    ja: '何が起きるか、元に戻せるか。',
    zh: '会发生什么，以及能否撤销。',
  },
  'What the button does, not `OK` or `Yes`: `Delete`.': {
    ja: 'ボタンがすること。`OK` や `Yes` ではなく、`Delete` のように書きます。',
    zh: '按钮的作用，不要写 `OK` 或 `Yes`，而是 `Delete`。',
  },
  '`danger`, unless it is given: most of what is asked about takes something away.': {
    ja: '渡さなければ `danger` です。確かめることの多くは、何かを消すためです。',
    zh: '不传时为 `danger`：需要确认的操作大多会删除内容。',
  },
  'Sends a form instead: the address it is posted to, which works without client JavaScript, or in React a server action.':
    {
      ja: '代わりにフォームを送ります。送り先のアドレスを書くと、クライアントの JavaScript が無くても動きます。React ではサーバーアクションも渡せます。',
      zh: '改为发送表单：写提交的地址时，没有客户端 JavaScript 也能使用；在 React 中也可以是服务器操作。',
    },
  'What the form sends along, as hidden fields.': {
    ja: 'フォームで一緒に送るもの。非表示の欄で書きます。',
    zh: '随表单一起发送的内容，写成隐藏字段。',
  },
  'Why it did not work, for the user. It shows over the buttons, and is read at once.': {
    ja: 'うまくいかなかった理由を、使う人に伝える文。ボタンの上に出て、すぐに読み上げられます。',
    zh: '没有成功的原因，写给用户看。显示在按钮上方，并立即朗读。',
  },
  '`bottom` is a sheet that comes up from the bottom, as on phones: as high as what is in it, and pulling its handle down closes it, as the close button does.':
    {
      ja: '`bottom` は、スマホのように下から出るシートです。高さは中身に合わせます。つまみを下に引くと閉じます。閉じるボタンでも閉じます。',
      zh: '`bottom` 是像手机上那样从底部出现的面板：高度随内容而定，把手柄往下拉可以关闭，关闭按钮也可以。',
    },
  'The person said yes.': { ja: '利用者が承知しました。', zh: '用户已确认。' },
};
