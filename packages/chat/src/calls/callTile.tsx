/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { HandIcon, MicOffIcon, PinIcon, ScreenShareIcon, WarningIcon } from '#icons';
import { useEffect, useRef, useState, type ReactNode } from '#jsx';
import { Avatar, IconButton, VisuallyHidden, type LookProps } from '#ui';
import { ariaBool, cx, Icon, lookOf, quietly, showIn, type IconProps } from '#ui/internal';

import { enCall } from './wordsCall';

import s from './callTile.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

/** One who takes part in a call, or a screen that is shared. */
export type CallPerson = {
  /** The same as long as they are there. A shared screen has one of its own: `ada-screen`. */
  id: string;
  /** The name of the person, below the picture. */
  name: string;
  /** The picture and the sound, as they come from the connection of the app. */
  stream?: MediaStream | null | undefined;
  /** The address of a picture of them, for while the camera is off. Without one, the first letters of the name. */
  src?: string | undefined;
  /** The person at the screen: seen as in a mirror, and not heard. */
  mine?: boolean | undefined;
  /** It is a screen that `name` shares: shown whole, and large. */
  screen?: boolean | undefined;
  /** Their microphone is muted. */
  muted?: boolean | undefined;
  /**
   * The camera is off. Left out, it is seen from the `stream`, which the browser of the others may only tell
   * late: until then the last picture stands still.
   */
  cameraOff?: boolean | undefined;
  /** Whether their voice is heard now: a line goes around them. */
  speaking?: boolean | undefined;
  /** They raised a hand. */
  handRaised?: boolean | undefined;
  /** Said only when it is not `good`. */
  connection?: 'good' | 'weak' | 'lost' | undefined;
  /** Whether the picture is turned as in a mirror. Left out, that of `mine` is. `false` for the back camera of a phone. */
  mirrored?: boolean | undefined;
};

/** Whether a picture comes in. A track of a connection is `muted` while nothing arrives. */
const hasPicture = (stream: MediaStream): boolean =>
  stream.getVideoTracks().some((track) => track.readyState === 'live' && !track.muted);

function usePicture(stream: MediaStream | null | undefined): boolean {
  const [isThere, setIsThere] = useState(false);
  useEffect(() => {
    if (stream === null || stream === undefined) {
      setIsThere(false);
      return undefined;
    }
    let heard: MediaStreamTrack[] = [];
    const read = (): void => setIsThere(hasPicture(stream));
    const each = (tell: (track: MediaStreamTrack, event: string) => void): void =>
      heard.forEach((track) => {
        ['mute', 'unmute', 'ended'].forEach((event) => {
          tell(track, event);
        });
      });
    const unhear = (): void => each((track, event) => track.removeEventListener(event, read));
    const hear = (): void => {
      unhear();
      heard = stream.getVideoTracks();
      each((track, event) => track.addEventListener(event, read));
      read();
    };
    hear();
    stream.addEventListener('addtrack', hear);
    stream.addEventListener('removetrack', hear);
    return () => {
      unhear();
      stream.removeEventListener('addtrack', hear);
      stream.removeEventListener('removetrack', hear);
    };
  }, [stream]);
  return isThere;
}

type PictureProps = {
  stream: MediaStream;
  whole: boolean;
  mirrored: boolean;
  /** Shows until the first picture is there: a track can be open for a while before that. */
  face: ReactNode;
};

/** Always silent: the sound is `CallSound`, which goes on while tiles come and go. */
function Picture({ stream, whole, mirrored, face }: PictureProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [hasBegun, setHasBegun] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (video === null) return undefined;
    const begin = (): void => setHasBegun(true);
    setHasBegun(false);
    video.addEventListener('loadeddata', begin);
    showIn(video, stream);
    void quietly(video.play());
    return () => {
      video.removeEventListener('loadeddata', begin);
      showIn(video, null);
    };
  }, [stream]);
  return (
    <>
      <video
        ref={ref}
        className={cx(
          s['picture'],
          whole && s['is-whole'],
          mirrored && s['is-mirror'],
          !hasBegun && s['is-waiting'],
        )}
        aria-hidden="true"
        autoPlay
        playsInline
        muted
      />
      {hasBegun ? null : face}
    </>
  );
}

function Mark({ icon, text }: { icon: IconProps['name']; text: string }) {
  return (
    <span className={s['mark']} title={text}>
      <Icon name={icon} />
      <VisuallyHidden>{text}</VisuallyHidden>
    </span>
  );
}

export type CallTileProps = Omit<CallPerson, 'id'> &
  LookProps & {
    /** Whether it is shown large. With `onPinnedChange`, a button changes it. */
    pinned?: boolean | undefined;
    /** The button was pressed. Called with whether it is to be large now. */
    onPinnedChange?: ((pinned: boolean) => void) | undefined;
    /** More over the picture, at its top: a `Badge`, a `Menu`. */
    children?: ReactNode;
  };

/**
 * One person in a call: the picture, or while the camera is off who they are, with the name and what has to
 * be known of them. It is silent: `CallGrid` plays the sound, and with tiles of your own `CallSound` does.
 */
export function CallTile(props: CallTileProps) {
  const { name, stream, src, mine = false, screen = false, muted = false, cameraOff } = props;
  const { speaking = false, handRaised = false, connection = 'good' } = props;
  const { mirrored = mine && !screen, pinned = false, onPinnedChange, children } = props;
  const { size, accent, className, style } = props;
  const words = useWords();
  const comesIn = usePicture(stream);
  const isSeen = stream !== null && stream !== undefined && cameraOff !== true && comesIn;
  const own = mine ? words.callYou(name) : name;
  const title = screen ? words.callScreenOf(own) : own;
  const face = (
    <span className={s['face']} aria-hidden="true">
      {screen ? (
        <Icon name={ScreenShareIcon} />
      ) : (
        <Avatar name={name} {...(src === undefined ? {} : { src })} size="xl" isNamed />
      )}
    </span>
  );
  return (
    <div
      {...lookOf(cx(s['tile'], speaking && s['is-speaking']), { size, accent, className, style })}
      role="group"
      aria-label={title}
    >
      {isSeen ? <Picture stream={stream} whole={screen} mirrored={mirrored} face={face} /> : face}
      <div className={s['top']}>
        {handRaised ? <Mark icon={HandIcon} text={words.callHandRaised} /> : null}
        {children}
        {onPinnedChange === undefined ? null : (
          <span className={s['pin']}>
            <IconButton
              size="s"
              icon={<PinIcon />}
              label={words.callPin(title)}
              aria-pressed={ariaBool(pinned)}
              className={cx(pinned && s['is-pinned'])}
              onClick={() => onPinnedChange(!pinned)}
            />
          </span>
        )}
      </div>
      <div className={s['foot']}>
        {muted ? <Mark icon={MicOffIcon} text={words.callMuted} /> : null}
        <span className={s['name']}>{title}</span>
        {connection === 'good' ? null : (
          <Mark icon={WarningIcon} text={connection === 'lost' ? words.callLost : words.callWeak} />
        )}
      </div>
    </div>
  );
}
