# Video calls

Beside `@najimu/ui`, the code on this page needs `@najimu/chat`; see [Packages](../install.md#packages).

The screens of a call with a picture: the check before it, the people with the buttons below them, and the
notice that somebody calls. The components show the pictures, play the sound and open the camera and the
microphone. They send nothing anywhere: the app makes the connection, with WebRTC or with a service for calls,
and gives the stream of each person.

For a conversation by voice alone, see [Voice conversation](./voice.md).

## A call

`VideoCall` fills the height that it is given. Everyone in the call is one of the `people`, and so is the
person at the screen, with `mine`.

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

- Each button is there only with its call: `onMuteChange`, `onCameraOffChange`, `onSharingChange`,
  `onHandRaisedChange`, `onEnd`. More buttons go in `actions`, such as one that opens a chat
- `state` says where the call is: `calling`, `connecting`, `on`, `reconnecting` or `ended`. It shows over the
  pictures, and screen readers hear it when it changes. `stateLabel` gives other words
- `caption` is what is being said, as text, for those who cannot hear it. It has a line of its own below
  the pictures. Give `''` between two sentences, so that the pictures keep their size
- Browsers may hold the sound back until something is pressed. A button to turn it on shows then

<!-- props: VideoCall -->

## The people

What is known of a person stands on their tile: `muted`, `handRaised`, and a `connection` that is `weak` or
`lost`. With `speaking` a line goes around them. Most services for calls tell who speaks; for a few people,
`useVoiceLevel` from [Voice conversation](./voice.md#the-microphone-and-the-level) can measure it.

While the camera is off, or no picture arrives, the picture in `src` or the first letters of the name show.

When somebody turns the camera off, let the app tell the others, as it tells who is muted, and set `cameraOff`. A browser may not notice it by itself, and then the last picture stands still.

- The tiles are as large as the place allows, in as many columns as fit best
- With two people the own picture is small in a corner over the other one
- A shared screen is one more of the `people`, with an `id` of its own and `screen: true`, there only
  while it is shared. It is shown whole, and large by itself. The pin on each tile makes another one large
- Beyond `max` tiles, the others are on further pages. Only the pictures on the page are drawn, and everyone is heard

`CallGrid` is all this without the frame and the buttons.

<!-- props: CallGrid -->

`CallTile` is one tile, for a layout of your own. It is silent, so that the sound does not stop when a tile goes
away: put one `CallSound` beside the tiles.

```tsx file=src/OwnLayout.tsx
import { CallSound, CallTile, type CallPerson } from '@najimu/chat/react';

export default function OwnLayout({
  speaker,
  listeners,
}: {
  speaker: CallPerson;
  listeners: CallPerson[];
}) {
  return (
    <>
      <CallTile name={speaker.name} stream={speaker.stream} speaking />
      <CallSound streams={[speaker, ...listeners].map(({ stream }) => stream)} />
    </>
  );
}
```

<!-- props: CallTile -->

<!-- props: CallSound -->

## With a chat beside it

`StageLayout` of `@najimu/media` puts a chat, or the list of the people, beside the call. The call takes the height that it is given, so
give it one.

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

To keep the call in a corner while the person opens other pages, give the `VideoCall` to `useMiniWindow().show()`, with a `ratio` such as
`4 / 3` and a `title` other than the `label` of the call. See
[A small window that keeps playing](./media.md#a-small-window-that-keeps-playing).

## Before the call

`CallLobby` shows how the person looks and whether the microphone hears them, before anybody else does.

```tsx file=src/Lobby.tsx
import { CallDevices, CallLobby, type CallMediaState } from '@najimu/chat/react';

type Props = { media: CallMediaState; isJoining: boolean; onJoin: () => void };

export default function Lobby({ media, isJoining, onJoin }: Props) {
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
      onJoin={onJoin}
    >
      <CallDevices
        microphone={media.microphoneId}
        onMicrophoneChange={media.setMicrophoneId}
        camera={media.cameraId}
        onCameraChange={media.setCameraId}
      />
    </CallLobby>
  );
}
```

Keep `useCallMedia` in the component around both screens, so that the camera stays on from one to the other.

<!-- props: CallLobby -->

`CallDevices` lists the microphones, cameras and speakers. Browsers tell them only after the person allowed one,
so before that there is nothing to see. The list of speakers is left out where the browser cannot change them, as
on Android.

<!-- props: CallDevices -->

## Somebody calls

`IncomingCall` says who calls. Screen readers hear it when it comes, and the focus stays where the person is
working. The app rings, puts it over the page, and takes it away when the caller gives up.

```tsx file=src/Ringing.tsx
import { IncomingCall } from '@najimu/chat/react';

type Props = { onAnswer: (camera: boolean) => void; onDecline: () => void };

export default function Ringing({ onAnswer, onDecline }: Props) {
  return (
    <IncomingCall
      name="Ada"
      detail="Design team"
      onAnswer={() => onAnswer(true)}
      onAnswerWithoutCamera={() => onAnswer(false)}
      onDecline={onDecline}
    />
  );
}
```

<!-- props: IncomingCall -->

## The camera and the microphone

`useCallMedia` opens both, and the browser asks the person once. Nothing is opened before `start`; call it from
a press.

- `audioTrack` and `videoTrack` are what to send. Hand them on each time they change: turning the camera on
  again, or going to another device, gives a new one
- `stream` has both, for the own tile
- `setMuted(true)` keeps the microphone open and sends silence. `setCameraOff(true)` lets the camera go, and its
  light goes out
- When one of the two gives nothing, the other one goes on. `microphoneError` and `cameraError` say why:
  `denied`, `missing`, `busy`, `unsupported` or `failed`. `VideoCall` and `CallLobby` put it into words.
  The one that failed shows as off, and turning it on tries again
- `defaultMuted` and `defaultCameraOff` begin with one of them off. `defaultMicrophoneId` and `defaultCameraId`
  are the devices of the last call
- `stop` lets both go, and so does leaving the page

`useScreenShare` shares a screen, a window or a tab. `supported` is false where the browser cannot do it, as on
Android: leave the button out there. It also ends when the person ends it in the bar of the browser. Closing the
list without choosing is no `error`.

`useCallDevices` gives the lists of devices for a screen of your own.
