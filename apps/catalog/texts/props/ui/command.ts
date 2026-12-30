/** The descriptions of the props in command of ui. */
export default {
  'What there is to run. With `onSearch`, what was found for the words so far.': {
    ja: '動かせるもの。`onSearch` を使うときは、今までに打った言葉で見つかったもの。',
    zh: '可以执行的命令。使用 `onSearch` 时，是目前输入的文字所找到的命令。',
  },
  'Finds the commands elsewhere, such as on a server. Called for each change of the words, and with none when it closes.':
    {
      ja: 'サーバーなど、ほかの場所で操作を探します。言葉が変わるたびに呼ばれ、閉じたときは空の文字で呼ばれます。',
      zh: '在别处（例如服务器上）查找命令。文字每次变化时都会调用，关闭时以空文字调用。',
    },
  'The id of the command that Enter runs until the arrows are used, else the first. For commands that come late above the others: with the one that was first here, the choice stays where it is.':
    {
      ja: '矢印キーを使うまで、Enter で実行される操作の id。省くと一番上のもの。ほかの操作が後から上に入るとき、それまで一番上だったものを渡すと、選んでいる所が動きません。',
      zh: '在使用方向键之前，按 Enter 会执行的命令的 id。省略时是第一个。当有命令稍后插到上方时，传入原来排在第一的命令，选中的位置就不会变。',
    },
  'What the `opens` of a `Button` names. An app that keeps `open` needs none.': {
    ja: '`Button` の `opens` に書く名前。`open` を自分で持つなら要りません。',
    zh: '`Button` 的 `opens` 所写的名称。自己保存 `open` 的应用不需要它。',
  },
  'Whether it is open, where the app keeps that: for a shortcut, such as Ctrl K. As in `Dialog`.': {
    ja: '開いているか。アプリが持つときに書きます。Ctrl K などのショートカット用で、`Dialog` と同じです。',
    zh: '是否打开，用于应用自己保存时：例如 Ctrl K 这样的快捷键。与 `Dialog` 相同。',
  },
  'It was closed: by Escape, by a press beside it, or by running a command.': {
    ja: 'Escape や、外側を押したとき、コマンドを動かしたときに、閉じると呼ばれます。',
    zh: '按 Escape、点按外侧或运行命令而关闭时调用。',
  },
  'The name of the field, also shown in it: `Find a command`.': {
    ja: '欄の名前。欄の中にも出ます。例: `Find a command`',
    zh: '输入框的名称，也显示在其中：`Find a command`。',
  },
  'What is said, and shown when there is none.': {
    ja: '読み上げられる言葉。1 つも無いときは画面にも出ます。',
    zh: '朗读的文字，没有结果时也会显示。',
  },
  'Its shortcut, written for the platform.': {
    ja: 'ショートカット。使う環境に合わせて書いたもの。',
    zh: '快捷键，按所在平台的写法。',
  },
  'Does it. The palette has closed by then.': {
    ja: '実行します。このときパレットはもう閉じています。',
    zh: '执行命令。此时面板已经关闭。',
  },
};
