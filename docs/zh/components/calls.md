# 视频通话

除了 `@najimu/ui`，本页的代码还需要 `@najimu/chat`，见[软件包](../install.md#packages)。

带画面的通话所需的界面：通话前的检查、参加的人和下方的按钮，以及来电提示。组件会显示画面、播放声音、打开摄像头和麦克风，但不向任何地方发送。连接由应用用 WebRTC 或通话服务建立，并把每个人的流传给组件。

只有语音的对话，见[语音对话](./voice.md)。

## 通话（VideoCall） {#a-call}

`VideoCall` 会占满给定的高度。通话中的每个人都放在 `people` 里，屏幕前的本人也一样，并加上 `mine`。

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

- 按钮只在传入对应的函数时出现：`onMuteChange`、`onCameraOffChange`、`onSharingChange`、`onHandRaisedChange`、`onEnd`。其他按钮放在 `actions` 中，例如打开聊天的按钮
- `state` 表示通话的状态：`calling`、`connecting`、`on`、`reconnecting` 或 `ended`。它显示在画面上，变化时会被朗读。可以用 `stateLabel` 换成别的说法
- `caption` 是正在说的内容的文字，供听不到的人阅读。它在画面下方单独占一行。两句话之间请传入 `''`，这样画面大小不会变化
- 浏览器可能会在用户按下某处之前阻止声音，这时会出现打开声音的按钮

下面的示例没有连接，也不使用摄像头，所以画面的位置显示姓名的首字母：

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

## 参加的人（CallGrid） {#the-people}

关于一个人的信息显示在其画面上：`muted`、`handRaised`，以及为 `weak` 或 `lost` 的 `connection`。加上 `speaking` 时周围有边框。大多数通话服务会告诉你谁在说话；人数不多时，可以用[语音对话](./voice.md#the-microphone-and-the-level)中的 `useVoiceLevel` 测量。

摄像头关闭或没有画面传来时，显示 `src` 中的图片或姓名的首字母。

对方关闭摄像头时，请像静音一样由应用告知，并设置 `cameraOff`。浏览器自己不一定能察觉，那时最后的画面会一直停在那里。

- 画面会按空间排成最合适的列数，尽可能大
- 只有两个人时，自己的画面缩小显示在对方画面的角落
- 共享的屏幕也是 `people` 中的一项，有自己的 `id`，并设 `screen: true`，只在共享期间放入。它完整显示，并自动放大。用每个画面上的图钉可以放大其他人
- 超过 `max` 的人在后面的页中。只绘制当前页的画面，但所有人的声音都能听到

`CallGrid` 就是去掉外框和按钮后的这些内容。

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

`CallTile` 是一个人的画面，用于自己排版。它不播放声音，这样画面消失时声音不会中断：请在旁边放一个 `CallSound`。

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

`CallControls` 只有那一排按钮，同样用于自己的布局：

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

## 在旁边放聊天 {#with-a-chat-beside-it}

用 `@najimu/media` 的 `StageLayout` 可以在通话旁边放置聊天或参加者列表。通话会占满给定的高度，所以请指定高度。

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

要在用户打开其他页面时让通话留在角落，请把 `VideoCall` 交给 `useMiniWindow().show()`，加上 `4 / 3` 这样的 `ratio`，并让 `title` 与通话的 `label` 不同。详见[小窗口的说明](./media.md#a-small-window-that-keeps-playing)。

## 通话之前（CallLobby） {#before-the-call}

`CallLobby` 让用户在别人看到之前，先看看自己的样子，并确认麦克风能否听到声音。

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

请把 `useCallMedia` 放在包含这两个界面的组件中，这样进入通话时摄像头会保持打开。

<!-- props: CallLobby -->

`CallDevices` 列出麦克风、摄像头和扬声器。浏览器只在用户允许其中之一后才会告知，所以在此之前什么也不显示。在 Android 等浏览器无法切换扬声器的地方，不会显示扬声器列表。

<!-- props: CallDevices -->

<!-- props: CallMediaOptions CallMediaState -->

## 来电（IncomingCall） {#somebody-calls}

`IncomingCall` 显示是谁来电。它出现时会被朗读，焦点仍留在用户正在操作的地方。播放铃声、放在页面上方、对方放弃时移除它，都由应用来做。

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

## 摄像头和麦克风 {#the-camera-and-the-microphone}

`useCallMedia` 同时打开两者，浏览器只询问一次。调用 `start` 之前什么也不会打开，请在按下按钮时调用它。

- `audioTrack` 和 `videoTrack` 是要发送的内容。重新打开摄像头或换用别的设备时会得到新的，所以每次变化都要传给连接
- `stream` 包含两者，用于自己的画面
- `setMuted(true)` 时麦克风保持打开并发送静音。`setCameraOff(true)` 会释放摄像头，指示灯也会熄灭
- 其中一个无法使用时，另一个照常工作。原因在 `microphoneError` 和 `cameraError` 中：`denied`、`missing`、`busy`、`unsupported` 或 `failed`。`VideoCall` 和 `CallLobby` 会用文字说明。无法使用的那个显示为关闭，再次打开就会重试
- `defaultMuted` 和 `defaultCameraOff` 让其中之一从关闭开始。`defaultMicrophoneId` 和 `defaultCameraId` 是上次通话使用的设备
- 调用 `stop` 或离开页面时，两者都会被释放

`useScreenShare` 共享屏幕、窗口或标签页。在 Android 等浏览器不支持的地方，`supported` 为 `false`，请不要显示按钮。用户在浏览器的提示栏中停止共享时，它也会结束。没有选择就关闭列表不算 `error`。

`useCallDevices` 返回设备列表，用于自己制作的界面。

<!-- props: CallDevicesState CallDevice -->

<!-- props: ScreenShareState -->

<!-- translated from: c7eb5adf5ffd -->
