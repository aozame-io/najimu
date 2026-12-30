import { useEffect, useMemo, useState } from '#jsx';

export type CallDevice = {
  /** The id the browser gives the device. */
  id: string;
  /** As the browser calls it. Empty where it does not say. */
  name: string;
};

export type CallDevicesState = {
  /** The microphones there are now. */
  microphones: readonly CallDevice[];
  /** The cameras there are now. */
  cameras: readonly CallDevice[];
  /** Empty too where the browser cannot send sound to another one, as on Android. */
  speakers: readonly CallDevice[];
  /** Reads them again. */
  refresh: () => void;
};

type Lists = Omit<CallDevicesState, 'refresh'>;
const NONE: Lists = { microphones: [], cameras: [], speakers: [] };

const canChooseSpeaker = (): boolean =>
  typeof HTMLMediaElement === 'function' && 'setSinkId' in HTMLMediaElement.prototype;

async function read(): Promise<Lists> {
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    const of = (wanted: MediaDeviceKind): CallDevice[] =>
      all
        // Without an id until the person allowed one of its kind
        .filter(({ kind, deviceId }) => kind === wanted && deviceId !== '')
        .map(({ deviceId, label }) => ({ id: deviceId, name: label }));
    return {
      microphones: of('audioinput'),
      cameras: of('videoinput'),
      speakers: canChooseSpeaker() ? of('audiooutput') : [],
    };
  } catch {
    // A page without https has none
    return NONE;
  }
}

/**
 * The microphones, cameras and speakers there are, kept up to date while they are plugged in and out. The
 * browser tells them only after the person allowed one, and says nothing then: they are read again when
 * `allowed` changes, such as the `state` of `useCallMedia`.
 */
export function useCallDevices(allowed?: string): CallDevicesState {
  const [lists, setLists] = useState(NONE);
  const reader = useMemo(() => {
    let isHere = true;
    return {
      refresh: (): void =>
        void (async () => {
          const next = await read();
          if (isHere) setLists(next);
        })(),
      here: (next: boolean): void => {
        isHere = next;
      },
    };
  }, []);
  useEffect(() => reader.refresh(), [reader, allowed]);
  useEffect(() => {
    reader.here(true);
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- https でないページには mediaDevices が無い
    navigator.mediaDevices?.addEventListener?.('devicechange', reader.refresh);
    return () => {
      reader.here(false);
      // oxlint-disable-next-line typescript/no-unnecessary-condition -- 同上
      navigator.mediaDevices?.removeEventListener?.('devicechange', reader.refresh);
    };
  }, [reader]);
  return { ...lists, refresh: reader.refresh };
}
