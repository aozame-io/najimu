/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import {
  HandIcon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  ScreenShareIcon,
  SettingsIcon,
  VideoIcon,
  VideoOffIcon,
} from '#icons';
import type { ReactNode } from '#jsx';
import { Popover, type LookProps } from '#ui';
import { ariaBool, cx, Icon, lookOf, type IconProps } from '#ui/internal';

import { enCall } from './wordsCall';

import s from './callControls.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

/** The microphone and the camera, as a call and the screen before it turn them off and on. */
export type CallSwitches = {
  /** The microphone is muted. With `onMuteChange`, a button changes it. */
  muted?: boolean | undefined;
  /** The microphone button was pressed. Called with whether it is to be muted now. */
  onMuteChange?: ((muted: boolean) => void) | undefined;
  /** The camera is off. With `onCameraOffChange`, a button changes it. */
  cameraOff?: boolean | undefined;
  /** The camera button was pressed. Called with whether it is to be off now. */
  onCameraOffChange?: ((cameraOff: boolean) => void) | undefined;
};

export type CallControlsProps = Omit<LookProps, 'size'> &
  CallSwitches & {
    /** What they are for, for screen readers: the name of the call. */
    label: string;
    /** The person shares a screen. With `onSharingChange`, a button changes it. */
    sharing?: boolean | undefined;
    /** The button for sharing the screen was pressed. Called with whether to share now. */
    onSharingChange?: ((sharing: boolean) => void) | undefined;
    /** The person raised a hand. With `onHandRaisedChange`, a button changes it. */
    handRaised?: boolean | undefined;
    /** The button with the hand was pressed. Called with whether the hand is up now. */
    onHandRaisedChange?: ((handRaised: boolean) => void) | undefined;
    /** What a button with a gear opens: `CallDevices`. */
    devices?: ReactNode;
    /** Leaves the call. */
    onEnd?: (() => void) | undefined;
    /** The name of the button that leaves: `Leave the call`. */
    endLabel?: string | undefined;
    /** More buttons, before the one that leaves: for the chat, for reactions. */
    actions?: ReactNode;
  };

type SwitchProps = {
  label: string;
  icon: IconProps['name'];
  pressed: boolean;
  /** Pressed, something is off: it stands out, as nobody hears or sees the person. */
  off?: boolean;
  onChange: (pressed: boolean) => void;
};

function Control({ label, icon, pressed, off = false, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      className={cx(s['control'], pressed && (off ? s['is-off'] : s['is-on']))}
      title={label}
      aria-label={label}
      aria-pressed={ariaBool(pressed)}
      onClick={() => onChange(!pressed)}
    >
      <Icon name={icon} size="l" />
    </button>
  );
}

/**
 * The buttons of a call: the microphone, the camera, the screen, the hand, and leaving. Each is there only
 * with its call, and its name says the same whether it is on or off.
 */
export function CallControls(props: CallControlsProps) {
  const { label, muted = false, onMuteChange, cameraOff = false, onCameraOffChange } = props;
  const { sharing = false, onSharingChange, handRaised = false, onHandRaisedChange } = props;
  const { devices, onEnd, endLabel, actions, accent, className, style } = props;
  const words = useWords();
  const end = endLabel ?? words.callLeave;
  return (
    <div {...lookOf(s['controls'], { accent, className, style })} role="group" aria-label={label}>
      {onMuteChange === undefined ? null : (
        <Control
          key="mute"
          label={words.callMute}
          icon={muted ? MicOffIcon : MicIcon}
          pressed={muted}
          off
          onChange={onMuteChange}
        />
      )}
      {onCameraOffChange === undefined ? null : (
        <Control
          key="camera"
          label={words.callCameraOff}
          icon={cameraOff ? VideoOffIcon : VideoIcon}
          pressed={cameraOff}
          off
          onChange={onCameraOffChange}
        />
      )}
      {onSharingChange === undefined ? null : (
        <Control
          key="share"
          label={words.callShareScreen}
          icon={ScreenShareIcon}
          pressed={sharing}
          onChange={onSharingChange}
        />
      )}
      {onHandRaisedChange === undefined ? null : (
        <Control
          key="hand"
          label={words.callRaiseHand}
          icon={HandIcon}
          pressed={handRaised}
          onChange={onHandRaisedChange}
        />
      )}
      {devices === undefined ? null : (
        <Popover
          key="devices"
          label={words.callDevices}
          icon={<SettingsIcon />}
          title={words.callDevices}
          align="center"
        >
          {devices}
        </Popover>
      )}
      {actions}
      {onEnd === undefined ? null : (
        <button
          key="end"
          type="button"
          className={cx(s['control'], s['is-end'])}
          title={end}
          aria-label={end}
          onClick={onEnd}
        >
          <Icon name={PhoneOffIcon} size="l" />
        </button>
      )}
    </div>
  );
}
