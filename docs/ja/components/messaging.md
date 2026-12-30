# メッセージのやり取り

このページのコードには、`@najimu/ui` のほかに `@najimu/chat` も要ります。[パッケージ](../install.md#packages)を見てください。

メッセージアプリのように、人どうしがやり取りするための部品です。会話の一覧、リアクション、返信、既読、入力中の表示、メンションがあります。メッセージと入力欄を描く[チャット](./chat.md)の部品と一緒に使います。部品はどこにも送りません。メッセージはアプリが持ち、部品に渡します。

```tsx file=src/Team.tsx live=420
import {
  Chat,
  ChatDivider,
  ChatInput,
  ChatMessage,
  ChatMessages,
  ChatReactions,
  ChatReceipt,
  ReactionButton,
  type Reaction,
} from '@najimu/chat/react';
import { Avatar } from '@najimu/ui/react';
import { useState } from 'react';

const ada = <Avatar name="Ada Lovelace" size="s" isNamed />;

export default function Team() {
  const [reactions, setReactions] = useState<Reaction[]>([
    { emoji: '👍', count: 2, names: ['Grace', 'Ben'] },
  ]);
  const toggle = (emoji: string) => {
    // Here the app tells its server. This one only counts
    const had = reactions.find((item) => item.emoji === emoji);
    if (had === undefined) setReactions([...reactions, { emoji, count: 1, mine: true }]);
    else {
      const next = { ...had, mine: !had.mine, count: had.count + (had.mine ? -1 : 1) };
      setReactions(reactions.map((item) => (item === had ? next : item)));
    }
  };
  return (
    <Chat style={{ height: 380 }}>
      <ChatMessages label="Design team">
        <ChatDivider>Today</ChatDivider>
        <ChatMessage name="Ada Lovelace" named avatar={ada} time="10:42">
          The new icons are in.
        </ChatMessage>
        <ChatMessage
          name="Ada Lovelace"
          joined
          avatar={ada}
          tools={<ReactionButton emojis={['👍', '🎉', '❤️']} onChoose={toggle} />}
          actions={<ChatReactions items={reactions} onToggle={toggle} />}
        >
          Can someone look at them today?
        </ChatMessage>
        <ChatMessage name="You" mine time="10:46" actions={<ChatReceipt state="read" />}>
          I will, after lunch.
        </ChatMessage>
      </ChatMessages>
      <ChatInput label="Message" onSend={() => undefined} />
    </Chat>
  );
}
```

カタログの `Examples/Messaging app` に、コピーして使える画面があります。会話の一覧と開いている会話が並び、スマートフォンではどちらか 1 つが出ます。

## 会話の一覧（ConversationList） {#the-list-of-conversations}

`ConversationList` は、会話ごとに 1 行を出します。相手が書いている間（`typing`）は入力中の表示が、書いてまだ送っていない文字（`draft`）があるときはその下書きが、最後のメッセージ（`text`）の代わりに出ます。

```tsx file=src/Inbox.tsx live=260
import { ConversationList } from '@najimu/chat/react';
import { useState } from 'react';

export default function Inbox() {
  const [open, setOpen] = useState('ada');
  return (
    <ConversationList
      label="Conversations"
      selected={open}
      onSelect={setOpen}
      items={[
        { id: 'ada', name: 'Ada Lovelace', online: true, text: 'See you there!', time: '10:42' },
        { id: 'team', name: 'Design team', group: true, unread: 3, text: 'Lunch?', time: '9:12' },
        { id: 'ben', name: 'Ben Okafor', draft: 'About tomorrow', time: 'Monday' },
      ]}
    />
  );
}
```

- 並び順はアプリが決めます。`pinned` の会話を先に、その次に新しい順で渡します
- 行はボタンです。会話ごとにページがあるアプリでは、`href` を渡すとリンクになります
- `actions` に渡したものは、行の最後に出ます。ピン留め、通知オフ、退出などをまとめた `Menu` を渡します
- 丸とアイコンの意味は、読み上げソフトには言葉で伝わります
- 会話を取ってきている間は `loading` を、取ってこられなかったときは `error` と `onRetry` を渡します。すでにある会話は残り、言葉はその下に出ます。会話が 1 つも無いときの表示は `empty` に渡します

<!-- props: ConversationList Conversation -->

## 続いているメッセージ {#messages-that-belong-together}

同じ人が続けて書いたメッセージには `joined` を付けます。前のメッセージとの間が詰まり、名前とアバターが出なくなります。メッセージの間には、日付の変わり目を示す `ChatDivider` を置けます。`unread` を付けると、新しいメッセージの始まりを示します。`ChatEvent` は、誰かが参加した、メッセージが削除されたなど、起きたことを伝えます。

```tsx file=src/Day.tsx live=280
import { ChatDivider, ChatEvent, ChatMessage, ChatMessages } from '@najimu/chat/react';
import { UserPlusIcon } from '@najimu/icons/react';

export default function Day() {
  return (
    <ChatMessages label="Design team">
      <ChatDivider>Today</ChatDivider>
      <ChatEvent icon={<UserPlusIcon />} time="9:30">
        Grace joined
      </ChatEvent>
      <ChatMessage name="Grace" named time="9:31">
        Good morning!
      </ChatMessage>
      <ChatMessage name="Grace" joined>
        Where are the new icons?
      </ChatMessage>
    </ChatMessages>
  );
}
```

<!-- props: ChatDivider ChatEvent -->

## リアクション {#reactions}

`ChatReactions` はメッセージの `actions` に入れます。リアクションを押すと自分の分が付き、もう一度押すと取り消せます。`onToggle` に絵文字が渡されるので、アプリが `count` と `mine` を変えます。`names` にはリアクションした人を渡します。

`ReactionButton` を押すと、少しの絵文字から選べます。メッセージの `tools` に入れると、ポインターかフォーカスがメッセージにある間、吹き出しの横に出ます。タッチ画面ではいつも出ます。

<!-- props: ChatReactions ReactionButton Reaction -->

## 返信（ChatReplies） {#replies}

`ChatQuote` は、ほかのメッセージを短く見せます。返信のメッセージでは、本文の先頭に置きます。メッセージと入力欄の間に `onRemove` を付けて置くと、どのメッセージに返信しているかを示します。

```tsx file=src/Reply.tsx live=400
import { Chat, ChatInput, ChatMessage, ChatMessages, ChatQuote } from '@najimu/chat/react';
import { Button } from '@najimu/ui/react';
import { useState } from 'react';

type Message = { id: string; name: string; text: string; replyTo?: Message | undefined };

const LUNCH: Message = { id: '1', name: 'Ada', text: 'Lunch at noon?' };

export default function Reply() {
  const [messages, setMessages] = useState<Message[]>([
    LUNCH,
    { id: '2', name: 'Grace', text: 'Yes, at the corner cafe.', replyTo: LUNCH },
  ]);
  const [replyTo, setReplyTo] = useState<Message>();
  return (
    <Chat style={{ height: 380 }}>
      <ChatMessages label="Design team">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            name={message.name}
            named
            mine={message.name === 'You'}
            actions={
              <Button emphasis="quiet" size="s" onClick={() => setReplyTo(message)}>
                Reply
              </Button>
            }
          >
            {message.replyTo && (
              <ChatQuote name={message.replyTo.name}>{message.replyTo.text}</ChatQuote>
            )}
            {message.text}
          </ChatMessage>
        ))}
      </ChatMessages>
      {replyTo && (
        <ChatQuote name={replyTo.name} onRemove={() => setReplyTo(undefined)}>
          {replyTo.text}
        </ChatQuote>
      )}
      <ChatInput
        label="Message"
        onSend={(text) => {
          setMessages([...messages, { id: crypto.randomUUID(), name: 'You', text, replyTo }]);
          setReplyTo(undefined);
        }}
      />
    </Chat>
  );
}
```

`label` と `icon` を渡すと、ピン留めしたメッセージをメッセージの一覧の上に出す帯にもなります。`onOpen` を渡すとボタンになり、元のメッセージへ移動できます。

返信を会話とは別の場所にまとめるときは、`ChatReplies` を使います。返信の数を見せ、押すと返信を開きます。

```tsx file=src/Replies.tsx live
import { ChatMessage, ChatReplies } from '@najimu/chat/react';
import { useState } from 'react';

export default function Replies() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ChatMessage
      name="Ada"
      named
      actions={
        <ChatReplies
          count={2}
          people={[{ name: 'Grace' }, { name: 'Ben' }]}
          time="10:42"
          onOpen={() => setIsOpen(true)}
        />
      }
    >
      Which icon is better? {isOpen && '(Here the app opens the replies.)'}
    </ChatMessage>
  );
}
```

<!-- props: ChatQuote ChatReplies -->

## 既読と入力中（ChatReceipt、ChatTyping） {#read-and-writing}

`ChatReceipt` は、自分のメッセージがどこまで届いたかを `sent`、`delivered`、`read` で示します。グループでは、読んだ人の数（`count`）か、読んだ人（`people`）を渡します。最後のメッセージの下に 1 つあれば足ります。

`ChatTyping` は、書いている人を伝えます。誰も書いていない間も、メッセージと入力欄の間に置いたままにします。行の高さが変わらないので、画面は動きません。読み上げソフトには、誰かが書き始めたときに伝わります。途中で人が増えても、もう一度は読みません。

```tsx file=src/Typing.tsx live
import { ChatTyping } from '@najimu/chat/react';
import { Button, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Typing() {
  const [names, setNames] = useState(['Ada', 'Grace']);
  return (
    <Stack>
      <ChatTyping names={names} />
      <Stack row>
        <Button onClick={() => setNames(['Ada', 'Grace'])}>Two people write</Button>
        <Button onClick={() => setNames([])}>Nobody writes</Button>
      </Stack>
    </Stack>
  );
}
```

<!-- props: ChatReceipt ChatTyping -->

## メンションとリンク（ChatMentions、ChatText） {#mentions-and-links}

`ChatMentions` で `ChatInput` を囲みます。`@` を書くと人の一覧が開き、矢印キーで選び、Enter か Tab で決め、Escape で閉じます。一覧が開いている間、Enter では送りません。

`ChatText` は、メッセージの文字をリンク付きで描き、`mentions` に渡した名前を目立たせます。`me` に渡した名前は読んでいる人を指すので、さらに目立ちます。

```tsx file=src/Mentions.tsx live=300
import {
  Chat,
  ChatInput,
  ChatMentions,
  ChatMessage,
  ChatMessages,
  ChatText,
} from '@najimu/chat/react';
import { useState } from 'react';

const people = [
  { name: 'Ada Lovelace', detail: 'Development' },
  { name: 'Grace Hopper', detail: 'Design' },
  { name: 'everyone', detail: 'All in this conversation' },
];

export default function Mentions() {
  const [texts, setTexts] = useState(['@Ada Lovelace the plan is at https://example.com/plan']);
  return (
    <Chat style={{ height: 280 }}>
      <ChatMessages label="Design team">
        {texts.map((text, i) => (
          <ChatMessage key={i} name="You" mine>
            <ChatText mentions={people.map((person) => person.name)}>{text}</ChatText>
          </ChatMessage>
        ))}
      </ChatMessages>
      <ChatMentions label="People to mention" people={people}>
        <ChatInput
          label="Message"
          placeholder="Write @"
          onSend={(text) => setTexts([...texts, text])}
        />
      </ChatMentions>
    </Chat>
  );
}
```

- リンクになるのは `http://` と `https://` で始まるアドレスだけです。新しいタブで開きます
- `@Adam` や `mail@Ada` の中の `@Ada` は、メンションになりません。全角の `＠` も使えます

<!-- props: ChatMentions ChatText MentionPerson -->

<!-- translated from: 9803a1d15961 -->
