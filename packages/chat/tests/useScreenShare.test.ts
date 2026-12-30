/** A shared screen as state. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { clear, draw } from '../../../tests/support/stage';
import { fakeDevices, fakeStream, fakeTrack, refusal } from './fakeCall';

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

const seen: { screen?: ReturnType<typeof ui.useScreenShare> } = {};
function Screen() {
  seen.screen = ui.useScreenShare();
  return null;
}
const screen = () => {
  if (seen.screen === undefined) throw new Error('not drawn');
  return seen.screen;
};
async function share(): Promise<void> {
  draw(Screen, {});
  await flush(40);
  screen().start();
  await flush(40);
}

describe('sharing the screen', () => {
  test('it starts, and ends when it is stopped', async () => {
    const track = fakeTrack('video');
    devices.screen.mockImplementation(() => Promise.resolve(fakeStream(track)));
    await share();
    expect([screen().state, screen().supported]).toEqual(['on', true]);
    expect(screen().stream?.getVideoTracks()).toEqual([track]);
    screen().stop();
    await flush(40);
    expect([screen().state, screen().stream, track.stops]).toEqual(['off', undefined, 1]);
  });
  test('it ends when the person ends it in the bar of the browser', async () => {
    const track = fakeTrack('video');
    devices.screen.mockImplementation(() => Promise.resolve(fakeStream(track)));
    await share();
    track.dispatchEvent(new Event('ended'));
    await flush(40);
    expect([screen().state, screen().error]).toEqual(['off', undefined]);
  });
  test('closing the list without choosing is no error, and anything else is', async () => {
    devices.screen.mockImplementation(() => Promise.reject(refusal('NotAllowedError')));
    await share();
    expect([screen().state, screen().error]).toEqual(['off', undefined]);
    devices.screen.mockImplementation(() => Promise.reject(refusal('NotReadableError')));
    screen().start();
    await flush(40);
    expect(screen().error).toBe('busy');
    devices.screen.mockImplementation(() => Promise.reject(refusal('AbortError')));
    screen().start();
    await flush(40);
    expect(screen().error).toBe('failed');
  });
  test('a screen that is chosen after a stop is let go', async () => {
    const track = fakeTrack('video');
    let choose = (_stream: MediaStream): void => undefined;
    devices.screen.mockImplementation(
      () =>
        new Promise((resolve) => {
          choose = resolve;
        }),
    );
    await share();
    expect(screen().state).toBe('asking');
    screen().stop();
    choose(fakeStream(track));
    await flush(40);
    expect([screen().state, track.stops]).toEqual(['off', 1]);
  });
  test('a browser that cannot do it says so', async () => {
    devices.restore();
    await share();
    expect([screen().supported, screen().error]).toEqual([false, 'unsupported']);
  });
});
