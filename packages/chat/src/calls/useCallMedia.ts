/** The microphone, the camera and the screen of the person as state: for a call. Nothing is sent anywhere. */
import { useEffect, useMemo, useRef, useState } from '#jsx';
import { quietly } from '#ui/internal';

import { createCallMedia, type CallMediaCalls, type CallMediaValues } from './callMedia';

export type CallMediaOptions = {
  /** Whether it begins without sound. */
  defaultMuted?: boolean | undefined;
  /** Whether it begins without a picture: the browser does not ask for the camera then. */
  defaultCameraOff?: boolean | undefined;
  /** The devices of the last call, as the app keeps them. One that is gone gives way to another. */
  defaultMicrophoneId?: string | undefined;
  /** The camera of the last call, as the app keeps it. */
  defaultCameraId?: string | undefined;
  /** More that is asked of the microphone. Echo and noise are taken out without it. */
  microphone?: MediaTrackConstraints | undefined;
  /** More that is asked of the camera: `{ frameRate: 30 }`. Without it, 1,280 by 720 of the front one. */
  camera?: MediaTrackConstraints | undefined;
};

export type CallMediaState = CallMediaValues &
  CallMediaCalls & {
    /** Both together, to show the person: the `stream` of a `CallTile`. */
    stream: MediaStream | undefined;
    /** Whether the picture is of the person, as in a mirror: not from the back camera of a phone. */
    mirrored: boolean;
  };

const MICROPHONE = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const CAMERA = { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: { ideal: 'user' } };

/**
 * The microphone and the camera for a call. The browser asks once for both. With a WebRTC connection, hand
 * on `audioTrack` and `videoTrack` with `replaceTrack` each time they change.
 */
export function useCallMedia(options: CallMediaOptions = {}): CallMediaState {
  // What is asked is read when something is opened
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });
  const tellRef = useRef<((values: CallMediaValues) => void) | undefined>(undefined);
  const media = useMemo(
    () =>
      createCallMedia(
        {
          muted: options.defaultMuted ?? false,
          cameraOff: options.defaultCameraOff ?? false,
          microphoneId: options.defaultMicrophoneId,
          cameraId: options.defaultCameraId,
        },
        () => ({
          microphone: { ...MICROPHONE, ...optionsRef.current.microphone },
          camera: { ...CAMERA, ...optionsRef.current.camera },
        }),
        (values) => tellRef.current?.(values),
      ),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- default… は最初の 1 回だけ読む
    [],
  );
  const [values, setValues] = useState(media.values);
  useEffect(() => {
    tellRef.current = setValues;
    return () => {
      tellRef.current = undefined;
      // Leaving the page: both are given back
      media.stop();
    };
  }, [media]);
  const { audioTrack, videoTrack } = values;
  const stream = useMemo(() => {
    const tracks = [audioTrack, videoTrack].filter((track) => track !== undefined);
    return tracks.length === 0 ? undefined : new MediaStream(tracks);
  }, [audioTrack, videoTrack]);
  const mirrored = videoTrack?.getSettings().facingMode !== 'environment';
  const { start, stop, setMuted, setCameraOff, setMicrophoneId, setCameraId } = media;
  return {
    ...values,
    stream,
    mirrored,
    start,
    stop,
    setMuted,
    setCameraOff,
    setMicrophoneId,
    setCameraId,
  };
}

/** Why the screen is not shared. That the person chose nothing is no error. */
export type ScreenShareError = 'busy' | 'failed' | 'unsupported';

export type ScreenShareState = {
  /** `asking`: the person chooses what to share. */
  state: 'off' | 'asking' | 'on';
  /** What is shared, with its sound where the browser gives it. */
  stream: MediaStream | undefined;
  /** Why it did not start, until the next start. */
  error: ScreenShareError | undefined;
  /** False where the browser cannot do it, as on most phones: leave the button out. Known only in the browser. */
  supported: boolean;
  /** Call it from a press: browsers let the person choose only then. */
  start: () => void;
  /** Ends the sharing. */
  stop: () => void;
};

const canShare = (): boolean =>
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- https でないページや Android の Chrome には無い
  typeof navigator.mediaDevices?.getDisplayMedia === 'function';

type Shared = Pick<ScreenShareState, 'error' | 'state' | 'stream'>;
const UNSHARED: Shared = { state: 'off', stream: undefined, error: undefined };

/** Shares the screen, a window or a tab. It also ends when the person ends it in the bar of the browser. */
export function useScreenShare(): ScreenShareState {
  const [shared, setShared] = useState(UNSHARED);
  const [supported, setSupported] = useState(false);
  const streamRef = useRef<MediaStream | undefined>(undefined);
  /** Counts the starts and stops, so that a choice that comes after a stop is dropped. */
  const runRef = useRef(0);
  const release = (): void => {
    runRef.current += 1;
    (streamRef.current?.getTracks() ?? []).forEach((track) => {
      track.stop();
    });
    streamRef.current = undefined;
  };
  useEffect(() => {
    setSupported(canShare());
    return release;
  }, []);
  const stop = (): void => {
    release();
    setShared(UNSHARED);
  };
  const open = async (): Promise<void> => {
    const run = runRef.current;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      if (run !== runRef.current) {
        stream.getTracks().forEach((track) => {
          track.stop();
        });
        return;
      }
      streamRef.current = stream;
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (streamRef.current === stream) stop();
      });
      setShared({ state: 'on', stream, error: undefined });
    } catch (error) {
      if (run !== runRef.current) return;
      const name = error instanceof Error ? error.name : '';
      // The person closed the list of screens
      if (name === 'NotAllowedError') setShared(UNSHARED);
      else setShared({ ...UNSHARED, error: name === 'NotReadableError' ? 'busy' : 'failed' });
    }
  };
  const start = (): void => {
    if (shared.state !== 'off') return;
    if (!canShare()) {
      setShared({ ...UNSHARED, error: 'unsupported' });
      return;
    }
    release();
    setShared({ ...UNSHARED, state: 'asking' });
    void quietly(open());
  };
  return { ...shared, supported, start, stop };
}
