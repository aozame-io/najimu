/** The descriptions of the props in useComments of files. */
export default {
  'Asks the person to point at a place, or ends that.': {
    ja: '場所を指すよう利用者に求めるか、それをやめます。',
    zh: '请用户指出一个位置，或取消。',
  },
  'Whether the list is beside the file.': {
    ja: 'ファイルの横に一覧が出ているか。',
    zh: '列表是否显示在文件旁边。',
  },
  'Shows the list, or puts it away. What was written in it stays.': {
    ja: '一覧を出し入れします。書きかけの文は残ります。',
    zh: '显示或收起列表。其中写到一半的内容会保留。',
  },
  'The id of the thread that is chosen.': {
    ja: '選んでいるスレッドの id。',
    zh: '当前所选讨论串的 id。',
  },
  'Chooses a thread, from its mark in the file: the list opens, and the keyboard goes on in it. With `undefined`, none is chosen.':
    {
      ja: 'ファイルの中の印からスレッドを選びます。一覧が開き、フォーカスもそこへ移ります。`undefined` を渡すと、選んでいない状態に戻ります。',
      zh: '从文件中的标记选择讨论串：列表会打开，焦点也移到其中。传入 `undefined` 则取消选择。',
    },
  'The place that is being commented on. Mark it in the file.': {
    ja: '今コメントを書いている場所。ファイルの中に印を付けます。',
    zh: '正在评论的位置。请在文件中标出。',
  },
  'Starts a comment on a place: the list opens with a field for it.': {
    ja: 'ある場所へのコメントを始めます。一覧が開き、書く欄が出ます。',
    zh: '开始评论某个位置：列表会打开并显示输入框。',
  },
  'Gives the comment up.': { ja: '書きかけのコメントをやめます。', zh: '放弃这条评论。' },
  'The person was asked to point at a place: the next press on the file is for `start`.': {
    ja: '利用者に場所を選んでもらっているところ。次にファイルを押した場所を `start` に渡します。',
    zh: '正在请用户指出位置：下一次在文件上按下时应调用 `start`。',
  },
  'The name of the mark of a thread, for screen readers: `Comment by Ada: Is this right?`': {
    ja: 'スレッドの印の名前。スクリーンリーダー用です。`Comment by Ada: Is this right?` など。',
    zh: '讨论串标记的名称，供屏幕阅读器使用：`Comment by Ada: Is this right?`。',
  },
};
