/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import type { ReactNode } from '#jsx';
import type { LookProps } from '#ui';
import { isShown, lookOf } from '#ui/internal';

import { CallControls, type CallControlsProps } from './callControls';
import { CallGrid, type CallGridProps } from './callGrid';
import { CallProblems, type CallProblemsProps } from './callProblems';
import { enCall, type CallWords } from './wordsCall';

import s from './videoCall.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

/** Where a call is. `calling`: nobody answered yet. `reconnecting`: the connection was lost and comes back. */
export type CallState = 'calling' | 'connecting' | 'on' | 'reconnecting' | 'ended';

export type VideoCallProps = Omit<LookProps, 'size'> &
  Omit<CallGridProps, 'label' | keyof LookProps> &
  Omit<CallControlsProps, 'label' | keyof LookProps> &
  CallProblemsProps & {
    /** What the call is, for screen readers: `Call with Ada`. */
    label: string;
    /** `on` if left out. The others are said over the pictures. */
    state?: CallState | undefined;
    /** Other words for the state: `Waiting for Ada`. */
    stateLabel?: string | undefined;
    /**
     * What is being said, as text, for those who cannot hear it. It has a line of its own below the pictures.
     * Between two sentences give `''`: the line keeps its place, and the pictures their size.
     */
    caption?: ReactNode;
    /** At the start of the bar: the title of the meeting, how long it has been going. */
    title?: ReactNode;
  };

const saidOf = (words: CallWords, state: CallState, isAlone: boolean): string =>
  ({
    calling: words.callCalling,
    connecting: words.callConnecting,
    on: isAlone ? words.callAlone : '',
    reconnecting: words.callReconnecting,
    ended: words.callEnded,
  })[state];

/**
 * A call with a picture: the people, and the buttons below them. It only shows, and plays the sound: the app
 * makes the connection, and gives the stream of each person. It fills the height that it is given.
 */
export function VideoCall(props: VideoCallProps) {
  const { label, state = 'on', stateLabel, caption, title, people } = props;
  const { pinned, onPinnedChange, max, speaker } = props;
  const { microphoneError, cameraError, error, accent, className, style } = props;
  const { muted, onMuteChange, cameraOff, onCameraOffChange, sharing, onSharingChange } = props;
  const { handRaised, onHandRaisedChange, devices, onEnd, endLabel, actions } = props;
  const words = useWords();
  const isAlone = people.every(({ mine }) => mine === true);
  const said = stateLabel ?? saidOf(words, state, isAlone);
  return (
    <section {...lookOf(s['call'], { accent, className, style })} aria-label={label}>
      <div className={s['stage']}>
        <CallGrid
          people={people}
          pinned={pinned}
          onPinnedChange={onPinnedChange}
          max={max}
          speaker={speaker}
        />
        {/* There from the start: what comes into it is read */}
        <p className={s['state']} role="status">
          {said}
        </p>
      </div>
      {isShown(caption) || caption === '' ? <p className={s['caption']}>{caption}</p> : null}
      <CallProblems microphoneError={microphoneError} cameraError={cameraError} error={error} />
      <div className={s['bar']}>
        {isShown(title) ? <div className={s['title']}>{title}</div> : null}
        <CallControls
          className={s['controls']}
          label={label}
          muted={muted}
          onMuteChange={onMuteChange}
          cameraOff={cameraOff}
          onCameraOffChange={onCameraOffChange}
          sharing={sharing}
          onSharingChange={onSharingChange}
          handRaised={handRaised}
          onHandRaisedChange={onHandRaisedChange}
          devices={devices}
          onEnd={onEnd}
          endLabel={endLabel}
          actions={actions}
        />
      </div>
    </section>
  );
}
