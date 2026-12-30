/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus, wordsOf } from '#core/internal';
import { VolumeIcon } from '#icons';
import { useEffect, useRef, useState } from '#jsx';
import { Button } from '#ui';
import { Icon, quietly } from '#ui/internal';

import { enCall } from './wordsCall';

import s from './callGrid.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

type VoiceProps = {
  stream: MediaStream;
  speaker: string | undefined;
  /** It is called with true when the browser plays it only after a press. */
  onHeld: (held: boolean) => void;
  /** Counts the presses: each tries again. */
  tries: number;
};

function Voice({ stream, speaker, onHeld, tries }: VoiceProps) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const audio = ref.current;
    if (audio === null) return undefined;
    audio.srcObject = stream;
    return () => {
      audio.srcObject = null;
    };
  }, [stream]);
  useEffect(() => {
    const audio = ref.current;
    if (audio === null || speaker === undefined) return;
    // Not on Android. One that is gone: the sound stays where it is
    if (!('setSinkId' in audio)) return;
    void quietly(audio.setSinkId(speaker));
  }, [speaker]);
  useEffect(() => {
    const play = async (): Promise<void> => {
      // Without sound there is nothing that the browser could hold back
      if (ref.current === null || stream.getAudioTracks().length === 0) return;
      try {
        await ref.current.play();
      } catch (error) {
        // Any other failure is a stream that went away
        if (error instanceof Error && error.name === 'NotAllowedError') onHeld(true);
      }
    };
    const again = (): void => void play();
    again();
    stream.addEventListener('addtrack', again);
    return () => stream.removeEventListener('addtrack', again);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 押すたびと、音が替わったときだけ鳴らし直す
  }, [stream, tries]);
  // oxlint-disable-next-line jsx-a11y/media-has-caption -- a voice in a call. `caption` of VideoCall is for its words
  return <audio ref={ref} autoPlay hidden />;
}

export type CallSoundProps = {
  /** The streams that are heard: those of the others, not of the person at the screen. */
  streams: readonly (MediaStream | null | undefined)[];
  /** The speaker it comes out of: an id of `useCallDevices`. Left out, that of the system. */
  speaker?: string | undefined;
};

/**
 * Plays the voices of a call. `CallGrid` has one already: this is for tiles of your own. When the browser
 * holds the sound back until something is pressed, a button shows.
 */
export function CallSound({ streams, speaker }: CallSoundProps) {
  const words = useWords();
  // The button goes away when it is pressed
  const keep = useKeptFocus();
  const [isHeld, setIsHeld] = useState(false);
  const [tries, setTries] = useState(0);
  const heard = [...new Set(streams)].filter((stream) => stream !== null && stream !== undefined);
  return (
    <>
      {heard.map((stream) => (
        <Voice key={stream.id} stream={stream} speaker={speaker} tries={tries} onHeld={setIsHeld} />
      ))}
      {isHeld ? (
        <div ref={keep} className={s['held']} role="alert">
          {words.callSoundHeld}
          <Button
            emphasis="strong"
            onClick={() => {
              setIsHeld(false);
              setTries((was) => was + 1);
            }}
          >
            <Icon name={VolumeIcon} />
            {words.callSoundOn}
          </Button>
        </div>
      ) : null}
    </>
  );
}
