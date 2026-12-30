/** The descriptions of the props in chat of chat. */
export default {
  'For many short messages of many people, as beside a live video: the name and the message in one line, without bubbles, all at the same side.':
    {
      ja: '大勢が短いメッセージをたくさん書く所のため。ライブ動画の横などに使います。名前とメッセージが 1 行に並び、吹き出しは無く、全員が同じ側に出ます。',
      zh: '用于很多人发送大量短消息的地方，例如直播视频旁边：名称和消息在同一行，没有气泡，都在同一侧。',
    },
  '`ChatMessages`, and a `ChatInput` below.': {
    ja: '`ChatMessages` と、その下の `ChatInput`。',
    zh: '`ChatMessages`，以及它下方的 `ChatInput`。',
  },
  'What the conversation is, for screen readers: `Conversation with Najimu`.': {
    ja: '何の会話か。読み上げソフト用です。例: `Conversation with Najimu`',
    zh: '这是什么对话，供屏幕阅读器使用：`Conversation with Najimu`。',
  },
  '`ChatMessage`s, the oldest first. Anything else can go between: a date, a button for older ones.':
    {
      ja: '`ChatMessage` を古い順に並べます。日付や、古いメッセージを読み込むボタンなども間に置けます。',
      zh: '按从旧到新排列的 `ChatMessage`。中间也可以放别的内容，例如日期、加载更早消息的按钮。',
    },
  'The name of the button that goes back to the end: `Go to the latest`.': {
    ja: '最後まで戻るボタンの名前。例: `Go to the latest`',
    zh: '回到末尾的按钮的名称：`Go to the latest`。',
  },
  'Who wrote it: `You`, `Najimu`. Screen readers say it before the message.': {
    ja: '書いた人。例: `You`、`Najimu`。読み上げソフトはメッセージの前に読みます。',
    zh: '谁写的：`You`、`Najimu`。屏幕阅读器会在消息之前读出。',
  },
  'Written by the person at the screen: at the other side, in the accent color.': {
    ja: '画面の前の人が書いたメッセージです。反対側に、アクセントの色で出ます。',
    zh: '由屏幕前的人写的消息：显示在另一侧，使用强调色。',
  },
  'Shows the name above the message: where more than two people write.': {
    ja: 'メッセージの上に名前を出します。3 人以上が書く会話で使います。',
    zh: '在消息上方显示名字，用于两人以上的对话。',
  },
  'An `Avatar` or an icon beside the message.': {
    ja: 'メッセージの横に置く `Avatar` かアイコン。',
    zh: '消息旁边的 `Avatar` 或图标。',
  },
  'When it was written, as the app writes times: `10:42`, a `RelativeTime`.': {
    ja: '書いた時刻。アプリの書き方で渡します。例: `10:42`、`RelativeTime`',
    zh: '写下的时间，按应用自己的写法：`10:42`、`RelativeTime`。',
  },
  'The message is still coming in. Three dots show after what is there, and screen readers get the whole message once this is over, not every piece.':
    {
      ja: 'メッセージがまだ届いている途中です。届いた分の後ろに 3 つの点が出ます。読み上げソフトには、届くたびではなく、終わったときに全体が 1 回だけ伝わります。',
      zh: '消息还在陆续到达。已到达的内容后面会显示三个点；屏幕阅读器不会逐段朗读，而是在结束时一次读出整条消息。',
    },
  'No bubble around it: a long answer with headings, lists and code.': {
    ja: '吹き出しで囲みません。見出しや箇条書きやコードのある長い答えに使います。',
    zh: '不带气泡，用于包含标题、列表和代码的长回答。',
  },
  "The person's own message is on its way. Said below it, once it takes more than a moment.": {
    ja: '自分のメッセージを送っている途中です。少し時間がかかったときだけ、メッセージの下に送信中と出ます。',
    zh: '自己的消息正在发送。只有耗时稍长时，才会在消息下方显示。',
  },
  'What went wrong with it, below the message, and what to do: `Not sent. Check the connection.`': {
    ja: 'うまくいかなかったことと、次にすること。メッセージの下に出ます。例: `Not sent. Check the connection.`',
    zh: '出了什么问题，以及该怎么做，显示在消息下方：`Not sent. Check the connection.`',
  },
  'With an `error`, a button to try again shows beside it.': {
    ja: '`error` があるとき、その横にやり直すボタンが出ます。',
    zh: '有 `error` 时，旁边会显示重试按钮。',
  },
  '`ChatAttachment`s that came with it.': {
    ja: '一緒に届いた `ChatAttachment`。',
    zh: '随消息一起的 `ChatAttachment`。',
  },
  'Buttons below the message: copy, try again, a rating.': {
    ja: 'メッセージの下のボタン。コピー、やり直し、評価など。',
    zh: '消息下方的按钮：复制、重试、评价。',
  },
  'The message. Text, or what the app draws from Markdown.': {
    ja: 'メッセージ。文字か、アプリが Markdown から描いたもの。',
    zh: '消息内容。可以是文字，也可以是应用根据 Markdown 绘制的内容。',
  },
  'It goes on from the message before it, of the same person: closer to it, without the avatar and the name. Screen readers still say who wrote it.':
    {
      ja: '同じ人の前のメッセージの続きです。間を詰め、アバターと名前を出しません。読み上げソフトは、書いた人を変わらず読みます。',
      zh: '接着同一个人的上一条消息：间距更小，不显示头像和名字。读屏软件仍会读出作者。',
    },
  'Buttons beside the bubble: react, reply, a `Menu` with the rest. They show while the pointer or the focus is on the message, and always on a touch screen.':
    {
      ja: '吹き出しの横のボタン。リアクション、返信、残りをまとめた `Menu` など。ポインターかフォーカスがメッセージにある間に出ます。タッチ画面ではいつも出ます。',
      zh: '气泡旁边的按钮：回应、回复，以及包含其他操作的 `Menu`。指针或焦点在消息上时显示，在触摸屏上始终显示。',
    },
  'What they are, for screen readers: `Suggestions`.': {
    ja: '何の並びか。読み上げソフト用です。例: `Suggestions`',
    zh: '这些是什么，供屏幕阅读器使用：`Suggestions`。',
  },
  'Things to say, each short enough for a button.': {
    ja: '言えること。どれもボタンに収まる長さにします。',
    zh: '可以说的话，每条都要短到能放进按钮。',
  },
  'Told the one that is pressed. Send it, or put it into the field.': {
    ja: '押されたものが渡されます。そのまま送るか、入力欄に入れます。',
    zh: '会收到被按下的那一条。可以直接发送，也可以填入输入框。',
  },
};
