/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { FormField, Select, type LookProps } from '#ui';
import { lookOf, type FieldEvent } from '#ui/internal';

import { useCallDevices, type CallDevice } from './useCallDevices';
import { enCall } from './wordsCall';

import s from './callDevices.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

export type CallDevicesProps = LookProps & {
  /** The id of the microphone in use. With `onMicrophoneChange` there is a list of them. */
  microphone?: string | undefined;
  /** Another microphone was chosen. Called with its id. */
  onMicrophoneChange?: ((id: string) => void) | undefined;
  /** The id of the camera in use. With `onCameraChange` there is a list of them. */
  camera?: string | undefined;
  /** Another camera was chosen. Called with its id. */
  onCameraChange?: ((id: string) => void) | undefined;
  /**
   * The id of the speaker. With `onSpeakerChange` there is a list of them, where the browser can send sound to
   * another one. Give the id to `CallGrid` or `VideoCall` too.
   */
  speaker?: string | undefined;
  /** Another speaker was chosen. Called with its id. */
  onSpeakerChange?: ((id: string) => void) | undefined;
};

type ListProps = {
  label: string;
  devices: readonly CallDevice[];
  value: string | undefined;
  onChange: ((id: string) => void) | undefined;
};

function DeviceList({ label, devices, value, onChange }: ListProps) {
  if (onChange === undefined || devices.length === 0) return null;
  // One that was unplugged is in no list: the first one is what the system uses
  const now = devices.find(({ id }) => id === value) ?? devices[0];
  return (
    <FormField label={label}>
      {(control) => (
        <Select
          {...control}
          value={now?.id}
          onChange={(e: FieldEvent) => {
            if (e.currentTarget instanceof HTMLSelectElement) onChange(e.currentTarget.value);
          }}
        >
          {devices.map(({ id, name }, at) => (
            <option key={id} value={id}>
              {name === '' ? `${label} ${String(at + 1)}` : name}
            </option>
          ))}
        </Select>
      )}
    </FormField>
  );
}

/**
 * Which microphone, camera and speaker are used, out of those there are. The browser tells them only after the
 * person allowed one: until then there is nothing to see.
 */
export function CallDevices(props: CallDevicesProps) {
  const { microphone, onMicrophoneChange, camera, onCameraChange, speaker, onSpeakerChange } =
    props;
  const { size, accent, className, style } = props;
  const words = useWords();
  const devices = useCallDevices(`${microphone ?? ''} ${camera ?? ''}`);
  return (
    <div {...lookOf(s['devices'], { size, accent, className, style })}>
      <DeviceList
        label={words.callMicrophone}
        devices={devices.microphones}
        value={microphone}
        onChange={onMicrophoneChange}
      />
      <DeviceList
        label={words.callCamera}
        devices={devices.cameras}
        value={camera}
        onChange={onCameraChange}
      />
      <DeviceList
        label={words.callSpeaker}
        devices={devices.speakers}
        value={speaker}
        onChange={onSpeakerChange}
      />
    </div>
  );
}
