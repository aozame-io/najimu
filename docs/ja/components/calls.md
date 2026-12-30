# ビデオ通話

このページのコードには、`@najimu/ui` のほかに `@najimu/chat` も要ります。[パッケージ](../install.md#packages)を見てください。

映像のある通話の画面です。通話に入る前の確認、参加者と操作のボタン、着信の知らせがあります。部品は映像を見せ、音を鳴らし、カメラとマイクを開きますが、どこにも送りません。接続は、WebRTC や通話のサービスを使ってアプリが作り、参加者ごとのストリームを部品に渡します。

声だけの会話には、[声での会話](./voice.md)を使います。

## 通話（VideoCall） {#a-call}

`VideoCall` は、渡された高さいっぱいに広がります。通話にいる人は全員 `people` に入れます。画面の前の本人も入れて、`mine` を付けます。

```tsx file=src/Meeting.tsx
import {
  CallDevices,
  VideoCall,
  useCallMedia,
  useScreenShare,
  type CallPerson,
} from '@najimu/chat/react';
import { useEffect } from 'react';

type Props = {
  /** The others, with the streams that the connection of the app gives. */
  others: CallPerson[];
  /** Hand on what is sent: `sender.replaceTrack(track)` of a WebRTC connection. */
  send: (kind: 'audio' | 'video' | 'screen', track: MediaStreamTrack | null) => void;
  onLeave: () => void;
};

export default function Meeting({ others, send, onLeave }: Props) {
  const media = useCallMedia();
  const screen = useScreenShare();
  const { audioTrack, videoTrack } = media;
  const { stream: shared } = screen;
  useEffect(() => send('audio', audioTrack ?? null), [send, audioTrack]);
  useEffect(() => send('video', videoTrack ?? null), [send, videoTrack]);
  useEffect(() => send('screen', shared?.getVideoTracks()[0] ?? null), [send, shared]);

  const me: CallPerson = {
    id: 'me',
    name: 'Sora',
    mine: true,
    stream: media.stream,
    mirrored: media.mirrored,
    muted: media.muted,
    cameraOff: media.cameraOff,
  };
  if (media.state === 'off') {
    return (
      <button type="button" onClick={media.start}>
        Join
      </button>
    );
  }
  return (
    <div style={{ height: '100dvh' }}>
      <VideoCall
        label="Weekly meeting"
        people={[...others, me]}
        muted={media.muted}
        onMuteChange={media.setMuted}
        cameraOff={media.cameraOff}
        onCameraOffChange={media.setCameraOff}
        sharing={screen.state === 'on'}
        onSharingChange={
          screen.supported ? (on) => (on ? screen.start() : screen.stop()) : undefined
        }
        microphoneError={media.microphoneError}
        cameraError={media.cameraError}
        devices={
          <CallDevices
            microphone={media.microphoneId}
            onMicrophoneChange={media.setMicrophoneId}
            camera={media.cameraId}
            onCameraChange={media.setCameraId}
          />
        }
        onEnd={() => {
          media.stop();
          screen.stop();
          onLeave();
        }}
      />
    </div>
  );
}
```

- ボタンは、`onMuteChange`、`onCameraOffChange`、`onSharingChange`、`onHandRaisedChange`、`onEnd` を渡したものだけが出ます。チャットを開くボタンなどは `actions` に足します
- `state` は通話の状態で、`calling`、`connecting`、`on`、`reconnecting`、`ended` のどれかです。映像の上に言葉で出て、変わったときに読み上げられます。`stateLabel` で別の言葉にできます
- `caption` は話している内容の文字です。聞こえない人が読みます。映像の下に専用の行を取ります。話が途切れている間は `''` を渡すと、映像の大きさが変わりません
- ブラウザーは、何かを押すまで音を止めることがあります。そのときは、音を出すボタンが出ます

次の見本は通信もカメラも使わないので、映像の代わりに名前の頭文字が出ます。

```tsx file=src/TryCall.tsx live=480
import { VideoCall } from '@najimu/chat/react';
import { useState } from 'react';

export default function TryCall() {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [state, setState] = useState<'on' | 'ended'>('on');
  return (
    <div style={{ height: 440 }}>
      <VideoCall
        label="Weekly meeting"
        title="Weekly meeting"
        state={state}
        people={[
          { id: 'ada', name: 'Ada', speaking: true },
          { id: 'ben', name: 'Ben', muted: true },
          { id: 'chika', name: 'Chika', connection: 'weak' },
          { id: 'me', name: 'Sora', mine: true, muted, cameraOff, handRaised },
        ]}
        muted={muted}
        onMuteChange={setMuted}
        cameraOff={cameraOff}
        onCameraOffChange={setCameraOff}
        handRaised={handRaised}
        onHandRaisedChange={setHandRaised}
        caption="Shall we start with the icons?"
        onEnd={() => setState('ended')}
      />
    </div>
  );
}
```

<!-- props: VideoCall CallPerson -->

## 参加者（CallGrid） {#the-people}

`muted`、`handRaised`、`weak` か `lost` の `connection` は、その人の映像の上に出ます。`speaking` を付けると線で囲みます。だれが話しているかは、通話のサービスの多くが教えてくれます。少ない人数なら、[声での会話](./voice.md#the-microphone-and-the-level)の `useVoiceLevel` で測れます。

カメラがオフの間や映像が届かない間は、`src` の画像か、名前の頭文字が出ます。

相手がカメラをオフにしたことは、ミュートと同じようにアプリから伝えて、`cameraOff` に入れてください。ブラウザーだけでは気づけないことがあり、そのときは最後の映像が止まったまま残ります。

- 映像は、場所に合わせてできるだけ大きくなるように、列の数を変えて並びます
- 2 人のときは、相手の映像の隅に、自分の映像が小さく出ます
- 共有された画面も `people` の 1 つです。別の `id` を付けて `screen: true` にし、共有している間だけ入れます。端を切らず、自動で大きく見せます。ほかの人は、映像の上のピンで大きくできます
- `max` を超えた人は、次のページに並びます。描くのは今のページの映像だけですが、声は全員分が聞こえます

`CallGrid` は、ここから枠とボタンを除いたものです。

```tsx file=src/Pictures.tsx live=360
import { CallGrid } from '@najimu/chat/react';

export default function Pictures() {
  return (
    <div style={{ height: 320 }}>
      <CallGrid
        people={[
          { id: 'ada', name: 'Ada', speaking: true },
          { id: 'ben', name: 'Ben', muted: true },
          { id: 'chika', name: 'Chika', handRaised: true },
          { id: 'me', name: 'Sora', mine: true },
        ]}
      />
    </div>
  );
}
```

<!-- props: CallGrid -->

`CallTile` は 1 人分の映像で、自分で並べるときに使います。映像が画面から消えても声が途切れないように、音は鳴らしません。`CallSound` を 1 つ、横に置いてください。

```tsx file=src/OwnLayout.tsx live
import { CallSound, CallTile, type CallPerson } from '@najimu/chat/react';
import { Grid } from '@najimu/ui/react';

// The app adds the `stream` of each person
const PEOPLE: CallPerson[] = [
  { id: 'ada', name: 'Ada', speaking: true },
  { id: 'ben', name: 'Ben', muted: true },
];

export default function OwnLayout() {
  return (
    <>
      <Grid column="m">
        {PEOPLE.map(({ id, ...person }) => (
          <CallTile key={id} {...person} style={{ aspectRatio: '16 / 9' }} />
        ))}
      </Grid>
      <CallSound streams={PEOPLE.map(({ stream }) => stream)} />
    </>
  );
}
```

<!-- props: CallTile -->

<!-- props: CallSound -->

`CallControls` は、ボタンの並びだけです。同じように自分で配置するときに使います。

```tsx file=src/OwnButtons.tsx live
import { CallControls } from '@najimu/chat/react';
import { useState } from 'react';

export default function OwnButtons() {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  return (
    <CallControls
      label="Weekly meeting"
      muted={muted}
      onMuteChange={setMuted}
      cameraOff={cameraOff}
      onCameraOffChange={setCameraOff}
      sharing={sharing}
      onSharingChange={setSharing}
      onEnd={() => {}}
    />
  );
}
```

<!-- props: CallControls -->

## 横にチャットを並べる {#with-a-chat-beside-it}

`@najimu/media` の `StageLayout` を使うと、通話の横にチャットや参加者の一覧を並べられます。通話は渡された高さいっぱいに広がるので、高さを決めてください。

```tsx file=src/CallWithChat.tsx
import { Chat, ChatInput, ChatMessage, ChatMessages } from '@najimu/chat/react';
import { StageLayout } from '@najimu/media/react';
import type { ReactNode } from 'react';

type Message = { id: string; name: string; text: string };
type Props = {
  /** The `VideoCall`. */
  call: ReactNode;
  messages: Message[];
  onSend: (text: string) => void;
};

export default function CallWithChat({ call, messages, onSend }: Props) {
  return (
    <StageLayout
      stage={<div style={{ height: '80dvh' }}>{call}</div>}
      asideLabel="Chat"
      aside={
        <Chat>
          <ChatMessages label="Messages" compact>
            {messages.map(({ id, name, text }) => (
              <ChatMessage key={id} name={name}>
                {text}
              </ChatMessage>
            ))}
          </ChatMessages>
          <ChatInput label="Message" onSend={onSend} />
        </Chat>
      }
    />
  );
}
```

ほかのページを開いている間も通話を隅に出しておくには、`VideoCall` を `useMiniWindow().show()` に渡します。`4 / 3` のような `ratio` を付け、`title` は通話の `label` と別の言葉にしてください。くわしくは[小さいウィンドウの説明](./media.md#a-small-window-that-keeps-playing)にあります。

## 通話に入る前（CallLobby） {#before-the-call}

`CallLobby` では、ほかの人に見える前に、自分の映り方と、マイクに声が入っているかを確かめられます。

```tsx file=src/Lobby.tsx live=460
import { CallDevices, CallLobby, useCallMedia } from '@najimu/chat/react';
import { Button, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Lobby() {
  const media = useCallMedia();
  const [isJoining, setIsJoining] = useState(false);
  return (
    <CallLobby
      label="Weekly meeting"
      name="Sora"
      stream={media.stream}
      mirrored={media.mirrored}
      muted={media.muted}
      onMuteChange={media.setMuted}
      cameraOff={media.cameraOff}
      onCameraOffChange={media.setCameraOff}
      microphoneError={media.microphoneError}
      cameraError={media.cameraError}
      busy={isJoining}
      onJoin={() => setIsJoining(true)}
    >
      {media.state === 'on' ? (
        <CallDevices
          microphone={media.microphoneId}
          onMicrophoneChange={media.setMicrophoneId}
          camera={media.cameraId}
          onCameraChange={media.setCameraId}
        />
      ) : (
        <Stack row>
          <Button busy={media.state === 'asking'} onClick={media.start}>
            Try the camera and the microphone
          </Button>
        </Stack>
      )}
    </CallLobby>
  );
}
```

通話に入ってもカメラがついたままになるように、`useCallMedia` は 2 つの画面を囲む部品で使います。

<!-- props: CallLobby -->

`CallDevices` は、マイク、カメラ、スピーカーの一覧です。ブラウザーは、どれかを許可したあとでしか一覧を教えないので、その前は何も出ません。Android のように、ブラウザーから音の出し先を変えられないときは、スピーカーの一覧を出しません。

<!-- props: CallDevices -->

<!-- props: CallMediaOptions CallMediaState -->

## 着信（IncomingCall） {#somebody-calls}

`IncomingCall` は、だれからの電話かを伝えます。出てきたときに読み上げられ、フォーカスは作業していた所から動きません。音を鳴らす、ページの上に置く、相手があきらめたら片付ける、の 3 つはアプリがします。

```tsx file=src/Ringing.tsx live
import { IncomingCall } from '@najimu/chat/react';
import { Button } from '@najimu/ui/react';
import { useState } from 'react';

export default function Ringing() {
  const [isRinging, setIsRinging] = useState(true);
  if (!isRinging) return <Button onClick={() => setIsRinging(true)}>Ring again</Button>;
  return (
    <IncomingCall
      name="Ada"
      detail="Design team"
      onAnswer={() => setIsRinging(false)}
      onAnswerWithoutCamera={() => setIsRinging(false)}
      onDecline={() => setIsRinging(false)}
    />
  );
}
```

<!-- props: IncomingCall -->

## カメラとマイク {#the-camera-and-the-microphone}

`useCallMedia` はカメラとマイクを一緒に開くので、ブラウザーが許可を尋ねるのは 1 回です。`start` を呼ぶまでは何も開きません。`start` は、ボタンを押したときに呼んでください。

- `audioTrack` と `videoTrack` が、相手に送るものです。カメラをつけ直したときや、別の機器に替えたときは新しいものになるので、変わるたびに接続へ渡します
- `stream` には両方が入っています。自分の映像に使います
- `setMuted(true)` の間も、マイクは開いたままで、無音を送ります。`setCameraOff(true)` にするとカメラを手放し、カメラのランプも消えます
- 片方が使えなくても、もう片方は動きます。理由は `microphoneError` と `cameraError` に、`denied`、`missing`、`busy`、`unsupported`、`failed` のどれかで入ります。`VideoCall` と `CallLobby` は、それを言葉にして伝えます。使えなかったほうはオフになり、オンにするともう一度試します
- `defaultMuted` と `defaultCameraOff` で、はじめからオフにできます。`defaultMicrophoneId` と `defaultCameraId` には、前の通話で使った機器を渡します
- `stop` を呼んだときと、ページから離れたときに、両方を手放します

`useScreenShare` は、画面、ウィンドウ、タブのどれかを共有します。Android のように、ブラウザーが対応していないときは `supported` が `false` になるので、ボタンを出さないでください。使う人がブラウザーのバーで共有をやめたときにも終わります。何も選ばずに一覧を閉じても、`error` にはなりません。

`useCallDevices` は、機器の一覧を返します。自分で画面を作るときに使います。

<!-- props: CallDevicesState CallDevice -->

<!-- props: ScreenShareState -->

<!-- translated from: c7eb5adf5ffd -->
