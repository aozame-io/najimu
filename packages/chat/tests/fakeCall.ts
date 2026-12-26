/** Streams and devices for the tests of a call: happy-dom has none, and plays nothing. */
import { mock } from 'bun:test';

export type FakeTrack = MediaStreamTrack & { muted: boolean; readyState: string; stops: number };

const names = { audio: 0, video: 0 };

export function fakeTrack(
  kind: 'audio' | 'video',
  settings: MediaTrackSettings = {},
  muted = false,
): FakeTrack {
  names[kind] += 1;
  const track = Object.assign(new EventTarget(), {
    id: `${kind}-${String(names[kind])}`,
    kind,
    muted,
    enabled: true,
    readyState: 'live',
    stops: 0,
    getSettings: () => settings,
    stop: () => {
      track.stops += 1;
      track.readyState = 'ended';
    },
  });
  return track as unknown as FakeTrack;
}

export type FakeStream = MediaStream & { put: (track: FakeTrack) => void };

export function fakeStream(...first: FakeTrack[]): FakeStream {
  const tracks = [...first];
  const stream = Object.assign(new EventTarget(), {
    id: `stream-${String(Math.random())}`,
    getTracks: () => [...tracks],
    getAudioTracks: () => tracks.filter(({ kind }) => kind === 'audio'),
    getVideoTracks: () => tracks.filter(({ kind }) => kind === 'video'),
    /** As the other side of a connection adds one. */
    put: (track: FakeTrack) => {
      tracks.push(track);
      stream.dispatchEvent(new Event('addtrack'));
    },
  });
  return stream as unknown as FakeStream;
}

export const refusal = (name: string): Error => Object.assign(new Error(name), { name });

type Device = { kind: MediaDeviceKind; deviceId: string; label: string };

/** Puts a `navigator.mediaDevices` there, and takes it away again with `restore`. */
export function fakeDevices() {
  const events = new EventTarget();
  const fake = {
    asked: [] as MediaStreamConstraints[],
    /** What it says to an ask, by the name of the error. Undefined gives what was asked for. */
    refuse: (_ask: MediaStreamConstraints): string | undefined => undefined,
    /** Held back until it is resolved: the person has not answered. */
    waiting: undefined as Promise<void> | undefined,
    blocked: [] as string[],
    given: [] as FakeTrack[],
    facingMode: 'user',
    list: [] as Device[],
    screen: mock(() => Promise.resolve(fakeStream(fakeTrack('video')) as MediaStream)),
    plug: (list: Device[]) => {
      fake.list = list;
      events.dispatchEvent(new Event('devicechange'));
    },
    restore: () => {
      Reflect.deleteProperty(navigator, 'mediaDevices');
      Reflect.deleteProperty(navigator, 'permissions');
      globalThis.MediaStream = Real;
    },
  };
  const Real = globalThis.MediaStream;
  const idOf = (ask: boolean | MediaTrackConstraints | undefined, other: string): string =>
    typeof ask === 'object' && typeof ask.deviceId === 'string' ? ask.deviceId : other;
  const getUserMedia = async (ask: MediaStreamConstraints): Promise<MediaStream> => {
    fake.asked.push(ask);
    await fake.waiting;
    const no = fake.refuse(ask);
    if (no !== undefined) throw refusal(no);
    const { facingMode } = fake;
    const tracks = [
      ...(ask.audio === false ? [] : [fakeTrack('audio', { deviceId: idOf(ask.audio, 'mic-1') })]),
      ...(ask.video === false
        ? []
        : [fakeTrack('video', { deviceId: idOf(ask.video, 'cam-1'), facingMode })]),
    ];
    fake.given.push(...tracks);
    return fakeStream(...tracks);
  };
  const mediaDevices = Object.assign(events, {
    getUserMedia,
    getDisplayMedia: () => fake.screen(),
    enumerateDevices: () => Promise.resolve(fake.list),
  });
  Object.defineProperty(navigator, 'mediaDevices', { value: mediaDevices, configurable: true });
  Object.defineProperty(navigator, 'permissions', {
    value: {
      query: ({ name }: { name: string }) =>
        Promise.resolve({ state: fake.blocked.includes(name) ? 'denied' : 'prompt' }),
    },
    configurable: true,
  });
  // `new MediaStream(tracks)`, as the hook puts the two together
  globalThis.MediaStream = function Stream(tracks: FakeTrack[] = []) {
    return fakeStream(...tracks);
  } as unknown as typeof MediaStream;
  return fake;
}

/** What was given to each video and sound of the page, and whether the browser lets it play. */
export function fakePlayback() {
  const sources = new WeakMap<HTMLMediaElement, unknown>();
  const { prototype } = HTMLMediaElement;
  const before = ['srcObject', 'play', 'setSinkId'].map(
    (name) => [name, Object.getOwnPropertyDescriptor(prototype, name)] as const,
  );
  const fake = {
    isHeld: false,
    played: [] as HTMLMediaElement[],
    sinks: [] as string[],
    sourceOf: (el: HTMLMediaElement | null) => (el === null ? undefined : sources.get(el)),
    restore: () =>
      before.forEach(([name, descriptor]) => {
        if (descriptor === undefined) Reflect.deleteProperty(prototype, name);
        else Object.defineProperty(prototype, name, descriptor);
      }),
  };
  Object.defineProperty(prototype, 'srcObject', {
    configurable: true,
    get(this: HTMLMediaElement) {
      return sources.get(this) ?? null;
    },
    set(this: HTMLMediaElement, value: unknown) {
      sources.set(this, value);
    },
  });
  Object.defineProperty(prototype, 'play', {
    configurable: true,
    value(this: HTMLMediaElement) {
      fake.played.push(this);
      return fake.isHeld && this instanceof HTMLAudioElement
        ? Promise.reject(refusal('NotAllowedError'))
        : Promise.resolve();
    },
  });
  Object.defineProperty(prototype, 'setSinkId', {
    configurable: true,
    value: (id: string) => {
      fake.sinks.push(id);
      return Promise.resolve();
    },
  });
  return fake;
}
