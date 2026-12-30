/** The microphone and the camera of a call, without anything to see: what `useCallMedia` stands on. */
import { hasMicrophone, micErrorOf, type CameraError, type MicError } from '#ui/internal';

/** What is asked of the browser for each. */
export type CallAsk = {
  microphone: MediaTrackConstraints;
  camera: MediaTrackConstraints;
};

export type CallMediaValues = {
  /** `asking`: the browser asks the person, or the devices start. */
  state: 'off' | 'asking' | 'on';
  /** The sound of the microphone, to send. Muted, it goes on and is silent. */
  audioTrack: MediaStreamTrack | undefined;
  /** The picture of the camera, to send. It goes away with the camera, and another comes when it is on again. */
  videoTrack: MediaStreamTrack | undefined;
  /** Why there is no sound. Turning the microphone on again tries again. */
  microphoneError: MicError | undefined;
  /** Why there is no picture. Turning the camera on again tries again. */
  cameraError: CameraError | undefined;
  /** Whether the microphone is muted. */
  muted: boolean;
  /** Off, the camera is let go: its light goes out. */
  cameraOff: boolean;
  /** The device in use, or the one that was chosen. */
  microphoneId: string | undefined;
  /** The camera in use, or the one that was chosen. */
  cameraId: string | undefined;
};

export type CallMediaCalls = {
  /** Turns on what is not muted or off. Call it from a press, so that the person knows why the browser asks. */
  start: () => void;
  /** Lets both go. */
  stop: () => void;
  /** Mutes the microphone, or turns it on again. */
  setMuted: (muted: boolean) => void;
  /** Turns the camera off, or on again. */
  setCameraOff: (off: boolean) => void;
  /** Goes to another device: an id of `useCallDevices`. */
  setMicrophoneId: (id: string) => void;
  /** Goes to another camera: an id of `useCallDevices`. */
  setCameraId: (id: string) => void;
};

type Kind = 'camera' | 'microphone';
type Failure = { kind: Kind; error: unknown };

const nameOf = (error: unknown): string => (error instanceof Error ? error.name : '');

/** Whether the person, or the settings, said no to it before. Not every browser tells. */
async function isBlocked(name: Kind): Promise<boolean> {
  try {
    const { state } = await navigator.permissions.query({ name });
    return state === 'denied';
  } catch {
    return false;
  }
}

const askFor = (
  kinds: readonly Kind[],
  ask: CallAsk,
  ids: Record<Kind, string | undefined>,
): Promise<MediaStream> => {
  const of = (kind: Kind): MediaTrackConstraints | false => {
    if (!kinds.includes(kind)) return false;
    const id = ids[kind];
    if (id === undefined) return ask[kind];
    // Not `exact`: a device that was unplugged since gives way to another one. It says itself where it looks
    const { facingMode: _, ...rest } = ask[kind];
    return { ...rest, deviceId: id };
  };
  return navigator.mediaDevices.getUserMedia({ audio: of('microphone'), video: of('camera') });
};

/**
 * Asks for both at once, so that the person answers once. When one of them is the reason that there is
 * neither, the other comes alone.
 */
async function open(
  kinds: readonly Kind[],
  ask: CallAsk,
  ids: Record<Kind, string | undefined>,
): Promise<{ tracks: MediaStreamTrack[]; failed: Failure[] }> {
  try {
    const stream = await askFor(kinds, ask, ids);
    return { tracks: stream.getTracks(), failed: [] };
  } catch (error) {
    if (kinds.length < 2) return { tracks: [], failed: kinds.map((kind) => ({ kind, error })) };
    // A no to both is not asked again. Only one that was blocked before leaves the other to ask for
    const blocked = await Promise.all(kinds.map(isBlocked));
    const isNo = nameOf(error) === 'NotAllowedError';
    const again = kinds.filter((_, at) => blocked[at] !== true);
    if (isNo && again.length !== 1)
      return { tracks: [], failed: kinds.map((kind) => ({ kind, error })) };
    const out = await Promise.all(again.map((kind) => open([kind], ask, ids)));
    return {
      tracks: out.flatMap(({ tracks }) => tracks),
      failed: [
        ...kinds.filter((kind) => !again.includes(kind)).map((kind) => ({ kind, error })),
        ...out.flatMap(({ failed }) => failed),
      ],
    };
  }
}

const NOTHING: CallMediaValues = {
  state: 'off',
  audioTrack: undefined,
  videoTrack: undefined,
  microphoneError: undefined,
  cameraError: undefined,
  muted: false,
  cameraOff: false,
  microphoneId: undefined,
  cameraId: undefined,
};

/** It shows as off then, and turning it on tries again. */
const failedWith = ({ kind, error }: Failure): Partial<CallMediaValues> =>
  kind === 'camera'
    ? { videoTrack: undefined, cameraOff: true, cameraError: micErrorOf(error) }
    : { audioTrack: undefined, muted: true, microphoneError: micErrorOf(error) };

/** Keeps both devices, and tells what changed. `ask` is read each time something is opened. */
export function createCallMedia(
  first: Partial<CallMediaValues>,
  ask: () => CallAsk,
  changed: (values: CallMediaValues) => void,
): CallMediaCalls & { values: () => CallMediaValues } {
  let now: CallMediaValues = { ...NOTHING, ...first };
  /** Counts what was opened and closed, so that an answer of the browser that comes too late is dropped. */
  const runs: Record<Kind, number> = { camera: 0, microphone: 0 };
  const set = (next: Partial<CallMediaValues>): void => {
    now = { ...now, ...next };
    changed(now);
  };
  const letGo = (kind: Kind): void => {
    runs[kind] += 1;
    (kind === 'camera' ? now.videoTrack : now.audioTrack)?.stop();
  };
  const without = (kind: Kind): Partial<CallMediaValues> =>
    kind === 'camera' ? { videoTrack: undefined } : { audioTrack: undefined };

  const take = (track: MediaStreamTrack): Partial<CallMediaValues> => {
    const kind: Kind = track.kind === 'video' ? 'camera' : 'microphone';
    const run = runs[kind];
    // Unplugged, or taken back in the settings of the browser
    track.addEventListener('ended', () => {
      if (run !== runs[kind]) return;
      letGo(kind);
      set(failedWith({ kind, error: new DOMException('It ended', 'NotReadableError') }));
    });
    const id = track.getSettings().deviceId;
    if (kind === 'camera') return { videoTrack: track, cameraId: id ?? now.cameraId };
    track.enabled = !now.muted;
    return { audioTrack: track, microphoneId: id ?? now.microphoneId };
  };

  const turnOn = async (kinds: readonly Kind[], more: Partial<CallMediaValues>): Promise<void> => {
    // What is on goes first: a phone opens only one camera at a time
    kinds.forEach(letGo);
    const mine = { ...runs };
    const isCurrent = (kind: Kind): boolean => mine[kind] === runs[kind];
    set({
      ...more,
      ...(kinds.includes('camera') ? { videoTrack: undefined, cameraError: undefined } : {}),
      ...(kinds.includes('microphone')
        ? { audioTrack: undefined, microphoneError: undefined }
        : {}),
    });
    const { microphoneId: microphone, cameraId: camera } = now;
    const { tracks, failed } = hasMicrophone()
      ? await open(kinds, ask(), { microphone, camera })
      : { tracks: [], failed: undefined };
    let next: Partial<CallMediaValues> = {};
    tracks.forEach((track) => {
      if (isCurrent(track.kind === 'video' ? 'camera' : 'microphone'))
        next = { ...next, ...take(track) };
      // Turned off, or gone, while the browser asked
      else track.stop();
    });
    if (failed === undefined) {
      next = {
        ...(kinds.includes('camera') ? { cameraOff: true, cameraError: 'unsupported' } : {}),
        ...(kinds.includes('microphone') ? { muted: true, microphoneError: 'unsupported' } : {}),
      };
    }
    (failed ?? [])
      .filter(({ kind }) => isCurrent(kind))
      .forEach((failure) => {
        next = { ...next, ...failedWith(failure) };
      });
    if (kinds.some(isCurrent)) set({ ...next, ...(now.state === 'asking' ? { state: 'on' } : {}) });
  };

  return {
    values: () => now,
    start: () => {
      if (now.state === 'off')
        void turnOn(now.cameraOff ? ['microphone'] : ['microphone', 'camera'], { state: 'asking' });
    },
    stop: () => {
      letGo('camera');
      letGo('microphone');
      set({ state: 'off', ...without('camera'), ...without('microphone') });
    },
    setMuted: (muted) => {
      if (now.audioTrack !== undefined) now.audioTrack.enabled = !muted;
      set({ muted });
      if (!muted && now.state === 'on' && now.audioTrack === undefined)
        void turnOn(['microphone'], {});
    },
    setCameraOff: (cameraOff) => {
      if (cameraOff) {
        letGo('camera');
        set({ cameraOff, ...without('camera') });
      } else if (now.state === 'off') set({ cameraOff });
      else if (now.cameraOff) void turnOn(['camera'], { cameraOff });
    },
    setMicrophoneId: (microphoneId) => {
      if (now.audioTrack === undefined) set({ microphoneId });
      else void turnOn(['microphone'], { microphoneId });
    },
    setCameraId: (cameraId) => {
      if (now.videoTrack === undefined) set({ cameraId });
      else void turnOn(['camera'], { cameraId });
    },
  };
}
