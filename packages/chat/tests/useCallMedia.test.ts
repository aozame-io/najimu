/** The microphone and the camera of a call as state. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { clear, draw } from '../../../tests/support/stage';
import { fakeDevices } from './fakeCall';

setupDom();
const ui = await import('../src/index');

let devices: ReturnType<typeof fakeDevices>;
beforeEach(() => {
  devices = fakeDevices();
});
afterEach(() => {
  clear();
  devices.restore();
});

type Media = ReturnType<typeof ui.useCallMedia>;
type Options = NonNullable<Parameters<typeof ui.useCallMedia>[0]>;
const seen: { media?: Media } = {};
function Call(options: Options) {
  seen.media = ui.useCallMedia(options);
  return null;
}
const media = (): Media => {
  if (seen.media === undefined) throw new Error('not drawn');
  return seen.media;
};
async function place(options: Options = {}): Promise<void> {
  draw(Call, options);
  await flush(40);
}
async function begin(options: Options = {}): Promise<void> {
  await place(options);
  media().start();
  await flush(40);
}
/** Which of the two an ask is for. */
const kindsOf = ({ audio, video }: MediaStreamConstraints): string =>
  [audio === false ? '' : 'mic', video === false ? '' : 'cam'].join('+');

describe('the microphone and the camera of a call', () => {
  test('nothing is asked until it starts, and then once for both', async () => {
    await place();
    expect([media().state, media().stream, devices.asked.length]).toEqual(['off', undefined, 0]);
    media().start();
    media().start();
    await flush(40);
    expect(devices.asked.map(kindsOf)).toEqual(['mic+cam']);
    expect(devices.asked[0]).toMatchObject({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 } },
    });
    const { state, audioTrack, videoTrack, stream, microphoneId, cameraId } = media();
    expect(state).toBe('on');
    expect(stream?.getTracks()).toEqual([audioTrack, videoTrack] as MediaStreamTrack[]);
    expect([microphoneId, cameraId]).toEqual(['mic-1', 'cam-1']);
  });
  test('more can be asked of each', async () => {
    await begin({ camera: { frameRate: 30 }, microphone: { noiseSuppression: false } });
    expect(devices.asked[0]).toMatchObject({
      audio: { echoCancellation: true, noiseSuppression: false },
      video: { frameRate: 30 },
    });
  });
  test('while the person has not answered it is asking', async () => {
    let answer = (): void => undefined;
    devices.waiting = new Promise((resolve) => {
      answer = resolve;
    });
    await begin();
    expect(media().state).toBe('asking');
    answer();
    await flush(40);
    expect(media().state).toBe('on');
  });
  test('muted, the microphone stays open and is silent', async () => {
    await begin();
    const { audioTrack } = media();
    media().setMuted(true);
    await flush(40);
    expect([media().muted, media().audioTrack === audioTrack, audioTrack?.enabled]).toEqual([
      true,
      true,
      false,
    ]);
    media().setMuted(false);
    await flush(40);
    expect(audioTrack?.enabled).toBe(true);
    expect(devices.asked).toHaveLength(1);
  });
  test('the camera is let go when it is off, and another picture comes when it is on again', async () => {
    await begin();
    const [, first] = devices.given;
    media().setCameraOff(true);
    await flush(40);
    expect([first?.stops, media().videoTrack, media().cameraOff]).toEqual([1, undefined, true]);
    expect(media().stream?.getVideoTracks()).toEqual([]);
    media().setCameraOff(false);
    await flush(40);
    expect(devices.asked.map(kindsOf)).toEqual(['mic+cam', '+cam']);
    expect(media().videoTrack).toBe(devices.given[2]);
    // The sound went on all the time
    expect(devices.given[0]?.stops).toBe(0);
  });
  test('it can begin muted and without a picture: the camera is not asked for', async () => {
    await begin({ defaultMuted: true, defaultCameraOff: true });
    expect(devices.asked.map(kindsOf)).toEqual(['mic+']);
    expect([media().muted, media().cameraOff, media().audioTrack?.enabled]).toEqual([
      true,
      true,
      false,
    ]);
  });
  test('without a camera the sound comes alone, and the camera says why', async () => {
    devices.refuse = ({ video }) => (video === false ? undefined : 'NotFoundError');
    await begin();
    expect(devices.asked.map(kindsOf)).toEqual(['mic+cam', 'mic+', '+cam']);
    expect([media().state, media().cameraError, media().cameraOff]).toEqual([
      'on',
      'missing',
      true,
    ]);
    expect([media().microphoneError, media().muted]).toEqual([undefined, false]);
    expect(media().audioTrack).toBeDefined();
    // One was connected: turning it on tries again
    devices.refuse = () => undefined;
    media().setCameraOff(false);
    await flush(40);
    expect([media().cameraError, media().videoTrack === undefined]).toEqual([undefined, false]);
  });
  test('a no to both is not asked again', async () => {
    devices.refuse = () => 'NotAllowedError';
    await begin();
    expect(devices.asked).toHaveLength(1);
    expect([media().microphoneError, media().cameraError]).toEqual(['denied', 'denied']);
    expect([media().state, media().muted, media().cameraOff]).toEqual(['on', true, true]);
    media().setMuted(false);
    await flush(40);
    expect(devices.asked.map(kindsOf)).toEqual(['mic+cam', 'mic+']);
    expect(media().muted).toBe(true);
  });
  test('when only one was blocked before, the other is asked for alone', async () => {
    devices.blocked = ['camera'];
    devices.refuse = ({ video }) => (video === false ? undefined : 'NotAllowedError');
    await begin();
    expect(devices.asked.map(kindsOf)).toEqual(['mic+cam', 'mic+']);
    expect([media().cameraError, media().microphoneError]).toEqual(['denied', undefined]);
    expect(media().audioTrack).toBeDefined();
  });
  test('another device takes the place of the one that is on', async () => {
    await begin();
    media().setCameraId('cam-2');
    media().setMicrophoneId('mic-2');
    await flush(40);
    const [, camera, microphone] = devices.asked;
    expect(camera?.video).toMatchObject({ deviceId: 'cam-2' });
    // It says itself where it looks
    expect(camera?.video).not.toHaveProperty('facingMode');
    expect(microphone?.audio).toMatchObject({ deviceId: 'mic-2' });
    expect(devices.given.map(({ stops }) => stops)).toEqual([1, 1, 0, 0]);
    expect([media().cameraId, media().microphoneId]).toEqual(['cam-2', 'mic-2']);
  });
  test('a device that is chosen while it is off is used the next time', async () => {
    await place({ defaultCameraOff: true, defaultMicrophoneId: 'mic-9' });
    media().setCameraId('cam-7');
    media().start();
    await flush(40);
    expect(devices.asked[0]?.audio).toMatchObject({ deviceId: 'mic-9' });
    media().setCameraOff(false);
    await flush(40);
    expect(devices.asked[1]?.video).toMatchObject({ deviceId: 'cam-7' });
  });
  test('one that is unplugged shows as off, and says so', async () => {
    await begin();
    devices.given[1]?.dispatchEvent(new Event('ended'));
    await flush(40);
    expect([media().cameraOff, media().cameraError, media().videoTrack]).toEqual([
      true,
      'busy',
      undefined,
    ]);
    expect(media().audioTrack).toBeDefined();
  });
  test('the end of a camera that was let go before changes nothing', async () => {
    await begin();
    media().setCameraId('cam-2');
    await flush(40);
    devices.given[1]?.dispatchEvent(new Event('ended'));
    await flush(40);
    expect([media().cameraOff, media().cameraError]).toEqual([false, undefined]);
  });
  test('turned off while the browser asks: the camera is let go when it comes', async () => {
    let answer = (): void => undefined;
    devices.waiting = new Promise((resolve) => {
      answer = resolve;
    });
    await begin();
    media().setCameraOff(true);
    answer();
    await flush(40);
    expect([media().state, media().videoTrack, media().cameraOff]).toEqual(['on', undefined, true]);
    expect(devices.given.map(({ kind, stops }) => `${kind} ${String(stops)}`)).toEqual([
      'audio 0',
      'video 1',
    ]);
  });
  test('stopped, both are let go, and it can start again', async () => {
    await begin();
    media().stop();
    await flush(40);
    expect(devices.given.map(({ stops }) => stops)).toEqual([1, 1]);
    expect([media().state, media().stream]).toEqual(['off', undefined]);
    media().start();
    await flush(40);
    expect(media().state).toBe('on');
  });
  test('leaving the page lets both go, also when they come only then', async () => {
    await begin();
    clear();
    await flush(40);
    expect(devices.given.map(({ stops }) => stops)).toEqual([1, 1]);
    let answer = (): void => undefined;
    devices.waiting = new Promise((resolve) => {
      answer = resolve;
    });
    await begin();
    clear();
    answer();
    await flush(40);
    expect(devices.given.map(({ stops }) => stops)).toEqual([1, 1, 1, 1]);
  });
  test('the back camera of a phone is no mirror', async () => {
    await begin();
    expect(media().mirrored).toBe(true);
    devices.facingMode = 'environment';
    media().setCameraId('back');
    await flush(40);
    expect(media().mirrored).toBe(false);
  });
  test('a page that gets no devices says so', async () => {
    devices.restore();
    await begin();
    expect([media().state, media().microphoneError, media().cameraError]).toEqual([
      'on',
      'unsupported',
      'unsupported',
    ]);
  });
});
