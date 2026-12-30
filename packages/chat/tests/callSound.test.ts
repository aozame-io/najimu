/** The sound of a call: each stream once, and what a browser holds back. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import { fakePlayback, fakeStream, fakeTrack } from './fakeCall';

setupDom();
const ui = await import('../src/index');

let playback: ReturnType<typeof fakePlayback>;
beforeEach(() => {
  playback = fakePlayback();
});
afterEach(async () => {
  clear();
  await flush(40);
  playback.restore();
});
async function press(el: HTMLElement | undefined): Promise<void> {
  el?.focus();
  el?.click();
  await flush(40);
}

async function sound(props: Parameters<typeof ui.CallSound>[0]): Promise<void> {
  draw(ui.CallSound, props);
  await flush(40);
}

describe('the sound', () => {
  test('each stream is played once, and let go of', async () => {
    const [a, b] = [fakeStream(fakeTrack('audio')), fakeStream(fakeTrack('audio'))];
    await sound({ streams: [a, b, a, null, undefined] });
    const played = all('audio') as HTMLAudioElement[];
    expect(played.map((el) => playback.sourceOf(el))).toEqual([a, b]);
    await sound({ streams: [b] });
    expect(playback.sourceOf(played[0] ?? null)).toBeNull();
  });
  test('it comes out of the chosen speaker', async () => {
    const stream = fakeStream(fakeTrack('audio'));
    await sound({ streams: [stream] });
    expect(playback.sinks).toEqual([]);
    await sound({ streams: [stream], speaker: 'headset' });
    expect(playback.sinks).toEqual(['headset']);
  });
  test('when the browser holds it back, a press turns it on', async () => {
    playback.isHeld = true;
    await sound({ streams: [fakeStream(fakeTrack('audio'))] });
    expect(one('[role="alert"]').textContent).toContain('holding the sound back');
    playback.isHeld = false;
    const before = playback.played.length;
    await press(all('button')[0]);
    expect([all('[role="alert"]').length, playback.played.length]).toEqual([0, before + 1]);
  });
  test('a stream without sound is not held back, until sound comes into it', async () => {
    playback.isHeld = true;
    const stream = fakeStream(fakeTrack('video'));
    await sound({ streams: [stream] });
    expect(all('[role="alert"]')).toHaveLength(0);
    stream.put(fakeTrack('audio'));
    await flush(40);
    expect(all('[role="alert"]')).toHaveLength(1);
  });
});
