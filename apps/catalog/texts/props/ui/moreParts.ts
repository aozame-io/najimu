/** The descriptions of the props in moreParts of ui. */
export default {
  'There is more: called when the end comes into sight, or when the button is pressed. Add the items that come to the ones that are there. Leave it out once there is no more.':
    {
      ja: '続きがあるときに渡します。終わりが見えたときか、ボタンが押されたときに呼ばれます。届いた項目は、すでにある項目に足してください。続きがなくなったら省きます。',
      zh: '还有更多时传入：末尾进入视野或按下按钮时会被调用。请把到达的项目加到已有的项目后面。没有更多时请省略。',
    },
  'How more is asked for: by itself at the end (`scroll`), or with a button. Take `button` when something follows that has to stay in reach, such as the footer of the page.':
    {
      ja: '続きの求め方。終わりで自動で求める（`scroll`）か、ボタンで求めます。ページのフッターのように、あとに続くものへ届く必要があるときは `button` にします。',
      zh: '如何请求更多：在末尾自动请求（`scroll`），或用按钮。后面有必须够得着的内容（例如页脚）时请用 `button`。',
    },
  'Items are on their way: `true`, or the words to say it with. The ones that are there stay.': {
    ja: '項目を読み込んでいるとき。`true` か、それを伝える言葉を渡します。すでにある項目は残ります。',
    zh: '项目正在加载：`true`，或用来说明的文字。已有的项目会保留。',
  },
  'Why the items did not come, for the user. The ones that are there stay.': {
    ja: '項目を読み込めなかった理由。使う人に向けて書きます。すでにある項目は残ります。',
    zh: '项目没有加载成功的原因，写给用户看。已有的项目会保留。',
  },
  'With `error`: shows a button to try again.': {
    ja: '`error` があるときに、やり直すボタンを出します。',
    zh: '有 `error` 时，显示重试按钮。',
  },
  'Shown at the end once there is no more: `No more orders`.': {
    ja: '続きがなくなったときに、終わりに出すもの。例: `No more orders`',
    zh: '没有更多时在末尾显示的内容：`No more orders`。',
  },
};
