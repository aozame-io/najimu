/** The descriptions of the props in voice of chat. */
export default {
  'How loud the voice is now, from 0 to 1: the ring around it grows with it.': {
    ja: '今の声の大きさ。0 から 1 です。声が大きいほど、まわりの輪が大きくなります。',
    zh: '当前声音的大小，从 0 到 1：声音越大，周围的环越大。',
  },
  'What it shows, for screen readers. Without it, it is only decoration beside a text that says the same.':
    {
      ja: '何を見せているか。読み上げソフト用です。渡さないと、同じことを書いた文字の横の飾りとして扱われます。',
      zh: '显示的是什么，供屏幕阅读器使用。不传时，它只是旁边那段相同文字的装饰。',
    },
  "How loud the voice that is heard now is, from 0 to 1: the person's while listening, the answer's while speaking.":
    {
      ja: '今聞こえている声の大きさ。0 から 1 です。聞いている間は使う人の声、話している間は答えの声を渡します。',
      zh: '当前听到的声音的大小，从 0 到 1：聆听时是使用者的声音，说话时是回答的声音。',
    },
  'Other words for the state: `Najimu is speaking`.': {
    ja: '状態を表す別の文。例: `Najimu is speaking`',
    zh: '表示状态的其他文字：`Najimu is speaking`。',
  },
  'What is being said, as text: the words of the person, or of the answer.': {
    ja: '話している内容の文字。使う人の言葉か、答えの言葉を渡します。',
    zh: '正在说的内容的文字：使用者的话，或回答的话。',
  },
  'Starts the conversation: the button that shows while the state is `idle`.': {
    ja: '会話を始めます。状態が `idle` の間に出るボタンで呼ばれます。',
    zh: '开始对话：状态为 `idle` 时显示的按钮会调用它。',
  },
  'Ends the conversation: the button that shows while it goes on.': {
    ja: '会話を終えます。会話が続いている間に出るボタンで呼ばれます。',
    zh: '结束对话：对话进行期间显示的按钮会调用它。',
  },
  'The text of the button that starts: `Start talking`.': {
    ja: '会話を始めるボタンの文字。例: `Start talking`',
    zh: '开始按钮的文字：`Start talking`。',
  },
  'The text of the button that ends: `End`.': {
    ja: '会話を終えるボタンの文字。例: `End`',
    zh: '结束按钮的文字：`End`。',
  },
  'What went wrong, and what to do about it.': {
    ja: 'うまくいかなかったことと、次にすること。',
    zh: '出了什么问题，以及该怎么做。',
  },
  'More buttons beside mute and end.': {
    ja: 'ミュートと終了の横に足すボタン。',
    zh: '静音和结束旁边的其他按钮。',
  },
  'What goes below: the conversation so far as `ChatMessages`.': {
    ja: '下に置くもの。ここまでの会話を `ChatMessages` で渡します。',
    zh: '放在下方的内容：用 `ChatMessages` 显示到目前为止的对话。',
  },
  'Where a conversation by voice is. `listening`: the person may speak. `thinking`: the answer is being made. `speaking`: the answer is heard.':
    {
      ja: '声での会話の今の状態。`listening` は話してよいとき、`thinking` は答えを作っているとき、`speaking` は答えを読み上げているとき。',
      zh: '语音对话当前的状态。`listening`：可以说话；`thinking`：正在生成回答；`speaking`：正在播放回答。',
    },
};
