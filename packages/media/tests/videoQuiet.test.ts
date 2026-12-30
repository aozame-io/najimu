/** The bar of the video player: when it goes out of sight, what brings it back, and what gives way to it. */
import { afterEach, describe, expect, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, one } from '../../../tests/support/stage';
import { tell } from './fakeMedia';
import { faked, type Faked } from './fakeVideo';

setupDom();
const ui = await import('../src/index');

/** Longer than the bar stays. */
const REST = 3100;
const settle = async (): Promise<void> => flush(60);
const isQuiet = (): boolean => one('section').classList.contains('is-quiet');
const point = (type: string, pointerType: string, on: Element = one('video')): boolean =>
  on.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true }));
/** A press as the browser tells it: which pointer it was, then the click. */
const press = (pointerType: string, clientX = 5, clientY = 5): void => {
  point('pointerdown', pointerType);
  one('video').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX, clientY }));
};

async function playing(values: Record<string, unknown> = {}): Promise<Faked> {
  draw(ui.Video, { src: '/talk.mp4', title: 'Harbor talk' });
  const el = faked({ paused: false, currentTime: 5 });
  Object.defineProperty(el, 'videoWidth', { configurable: true, value: 640, writable: true });
  Object.assign(el, values);
  await settle();
  tell(el, 'playing');
  await settle();
  return el;
}

afterEach(() => {
  clear();
});

describe('the bar of a video', () => {
  test('goes away while it plays, and comes back with the mouse and with a key', async () => {
    const el = await playing();
    expect(isQuiet()).toBe(false);
    await flush(REST);
    expect(isQuiet()).toBe(true);
    point('pointermove', 'mouse');
    await settle();
    expect(isQuiet()).toBe(false);
    // The mouse leaves the player: at once
    one('section').dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    await settle();
    expect(isQuiet()).toBe(true);
    one('section').dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    await settle();
    expect([isQuiet(), el.muted]).toEqual([false, true]);
  }, 15_000);

  test('stays while it is paused, while it loads, with sound alone and with an open menu', async () => {
    const el = await playing();
    one('.najimu-bar details').setAttribute('open', '');
    await flush(REST);
    expect(isQuiet()).toBe(false);
    one('.najimu-bar details').removeAttribute('open');
    await flush(REST);
    expect(isQuiet()).toBe(true);
    Object.assign(el, { readyState: 2 });
    tell(el, 'waiting');
    await settle();
    expect([isQuiet(), all('.najimu-waiting').length]).toEqual([false, 1]);
    Object.assign(el, { readyState: 4, videoWidth: 0 });
    tell(el, 'playing');
    await flush(REST);
    expect(isQuiet()).toBe(false);
    Object.assign(el, { videoWidth: 640, paused: true });
    tell(el, 'pause');
    await flush(REST);
    expect(isQuiet()).toBe(false);
  }, 20_000);

  test('a finger shows and hides it, and plays and pauses only with the large button', async () => {
    const el = await playing();
    expect(all('.najimu-big')).toEqual([]);
    press('touch');
    await settle();
    expect([isQuiet(), el.paused]).toEqual([true, false]);
    press('touch');
    await settle();
    expect([isQuiet(), el.paused, all('.najimu-big').length]).toEqual([false, false, 1]);
    one('.najimu-big').getBoundingClientRect = (): DOMRect => new DOMRect(100, 50, 60, 60);
    press('touch', 130, 80);
    expect(el.paused).toBe(true);
    // A mouse plays and pauses anywhere on the picture
    press('mouse');
    expect(el.paused).toBe(false);
  }, 15_000);

  test('captions give way to it, but not one with a place of its own', async () => {
    class Cue {
      text: string;
      line: number | 'auto';
      constructor(text: string, line: number | 'auto' = 'auto') {
        this.text = text;
        this.line = line;
      }
    }
    Object.assign(globalThis, { VTTCue: Cue });
    const cues = [new Cue('Two\nlines'), new Cue('At the top', 0)];
    draw(ui.Video, {
      src: '/talk.mp4',
      title: 'Harbor talk',
      tracks: [{ src: '/en.vtt', lang: 'en', label: 'English' }],
    });
    const activeCues = cues as unknown as TextTrackCueList;
    const el = faked({ paused: false, currentTime: 5 }, [{ mode: 'showing', activeCues }]);
    Object.defineProperties(el, {
      videoWidth: { configurable: true, value: 640 },
      clientHeight: { configurable: true, value: 400 },
      getBoundingClientRect: { configurable: true, value: () => new DOMRect(0, 0, 640, 400) },
    });
    Object.defineProperty(one('.najimu-bar'), 'offsetHeight', { configurable: true, value: 80 });
    await settle();
    tell(el, 'playing');
    await settle();
    // 80px are 4 of its lines, and it has 2
    expect(cues.map(({ line }) => line)).toEqual([-6, 0]);
    await flush(REST);
    expect(cues.map(({ line }) => line)).toEqual(['auto', 0]);
  }, 15_000);
});
