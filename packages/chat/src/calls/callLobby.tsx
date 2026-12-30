/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { VideoIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { Button, type LookProps } from '#ui';
import { Icon, lookOf } from '#ui/internal';

import { CallControls, type CallSwitches } from './callControls';
import { CallProblems, type CallProblemsProps } from './callProblems';
import { CallTile, type CallPerson } from './callTile';
import { useVoiceLevel } from '../voice/useVoice';
import { enCall } from './wordsCall';

import s from './videoCall.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

export type CallLobbyProps = LookProps &
  CallSwitches &
  CallProblemsProps &
  Pick<CallPerson, 'mirrored' | 'name' | 'src' | 'stream'> & {
    /** What is joined, for screen readers: `Weekly meeting`. */
    label: string;
    /** Joins the call: by the button, and by Enter in a field of `children`. */
    onJoin: () => void;
    /** The text of the button: `Join`. */
    joinLabel?: string | undefined;
    /** It is on its way: the button turns, and another press does nothing. */
    busy?: boolean | undefined;
    /** Between the picture and the button: `CallDevices`, a field for the name, who is there already. */
    children?: ReactNode;
  };

/** How loud the microphone is, so that the person sees that it hears them. */
function Level({ stream }: { stream: MediaStream | null | undefined }) {
  const words = useWords();
  // In tenths: it is drawn twenty times a second
  const tenths = Math.round(useVoiceLevel(stream) * 10);
  return (
    <span
      className={s['level']}
      role="meter"
      aria-label={words.callLevel}
      aria-valuemin={0}
      aria-valuemax={10}
      aria-valuenow={tenths}
    >
      <span style={{ width: `${String(tenths * 10)}%` }} />
    </span>
  );
}

/**
 * The screen before a call: how the person looks and whether they are heard, with the microphone and the camera
 * to turn off, and the button that joins. It is a form, so it cannot be in another one.
 */
export function CallLobby(props: CallLobbyProps) {
  const { label, name, src, stream, mirrored, onJoin, joinLabel, busy = false, children } = props;
  const { muted = false, onMuteChange, cameraOff, onCameraOffChange } = props;
  const { microphoneError, cameraError, error, size, accent, className, style } = props;
  const words = useWords();
  const hears = !muted && (stream?.getAudioTracks().length ?? 0) > 0;
  return (
    <form
      {...lookOf(s['lobby'], { size, accent, className, style })}
      aria-label={label}
      onSubmit={(e: { preventDefault: () => void }) => {
        e.preventDefault();
        if (!busy) onJoin();
      }}
    >
      <div className={s['view']}>
        <CallTile
          name={name}
          src={src}
          stream={stream}
          mine
          mirrored={mirrored}
          muted={muted}
          cameraOff={cameraOff}
        />
        <Level stream={hears ? stream : undefined} />
        <CallControls
          label={words.callDevices}
          muted={muted}
          onMuteChange={onMuteChange}
          cameraOff={cameraOff}
          onCameraOffChange={onCameraOffChange}
        />
      </div>
      <CallProblems microphoneError={microphoneError} cameraError={cameraError} error={error} />
      {children}
      <Button type="submit" emphasis="strong" size="l" busy={busy}>
        <Icon name={VideoIcon} />
        {joinLabel ?? words.callJoin}
      </Button>
    </form>
  );
}
