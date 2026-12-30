/** The descriptions of the props in inviteForm of organization. */
export default {
  'The roles that can be given, each with a line on what it can do.': {
    ja: '付けられる役割。それぞれに、できることを 1 行で書きます。',
    zh: '可以授予的角色，每个用一行说明能做什么。',
  },
  'The id of the role that is chosen at first. Take the one that can do least. Left out, the user has to choose.':
    {
      ja: '最初に選んである役割の id。できることが一番少ない役割にします。省くと、使う人が必ず選びます。',
      zh: '最初选中的角色的 id。请使用权限最少的角色。省略时用户必须自己选择。',
    },
  'Called with addresses that can be right and a role.': {
    ja: '形の正しいアドレスと役割が渡されます。',
    zh: '调用时传入格式正确的地址和一个角色。',
  },
  'The invitations are on their way: nothing can be changed. Once it is over, the form is empty again, or stays as it is when there is an `error`. Say it in `onInvite`, before anything is waited for.':
    {
      ja: '招待を送っている間です。何も変えられません。終わるとフォームは空に戻り、`error` があれば書いたものが残ります。`onInvite` の中で、何かを待つ前に true にします。',
      zh: '正在发送邀请，此时不能更改任何内容。结束后表单会清空，有 `error` 时则保持原样。请在 `onInvite` 中、开始等待之前设为 true。',
    },
  'Why they could not be sent, for the user. It is read at once, and what was typed stays.': {
    ja: '送れなかった理由。使う人に向けて書きます。すぐに読み上げられ、書いたものは残ります。',
    zh: '未能发送的原因，写给用户看。它会立即被朗读，已输入的内容会保留。',
  },
  'More fields, between the role and the button: a `MultiSelect` of the teams.': {
    ja: '役割とボタンの間に足す欄。チームを選ぶ `MultiSelect` など。',
    zh: '角色与按钮之间的更多字段，例如选择团队的 `MultiSelect`。',
  },
  'Buttons before the one that sends: `Cancel`, in a dialog.': {
    ja: '送るボタンの前に置くボタン。ダイアログの中の「キャンセル」など。',
    zh: '发送按钮之前的按钮，例如对话框中的“取消”。',
  },
  'The name of the button that sends: `Send invitations`.': {
    ja: '送るボタンの名前。省くと「招待を送る」です。',
    zh: '发送按钮的名称。省略时为“发送邀请”。',
  },
  'The id of the role that all of them get.': {
    ja: '全員に付ける役割の id。',
    zh: '所有人得到的角色的 id。',
  },
  'The addresses to invite.': { ja: '招待するメールアドレス。', zh: '要邀请的邮箱地址。' },
};
