/** The people in a call: how they are laid out, one of them, and all of them. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import { columnsFor } from '../src/calls/callLayout';
import { fakePlayback, fakeStream, fakeTrack } from './fakeCall';

setupDom();
const ui = await import('../src/index');

type Person = Parameters<typeof ui.CallGrid>[0]['people'][number];
let playback: ReturnType<typeof fakePlayback>;
beforeEach(() => {
  playback = fakePlayback();
});
afterEach(async () => {
  clear();
  await flush(40);
  playback.restore();
});
const names = (selector: string): (string | null)[] =>
  all(selector).map((el) => el.getAttribute('aria-label'));
const tiles = (): (string | null)[] => names('.najimu-tile');
const pin = (name: string): HTMLElement => named(`Show large: ${name}`);
async function press(el: HTMLElement | undefined): Promise<void> {
  el?.focus();
  el?.click();
  await flush(40);
}

describe('how many columns', () => {
  test('one and none are one', () => {
    expect([columnsFor(0, 800, 600), columnsFor(1, 800, 600)]).toEqual([1, 1]);
  });
  test('before there is a size it is about a square', () => {
    expect([2, 4, 5, 9].map((count) => columnsFor(count, 0, 0))).toEqual([2, 2, 3, 3]);
  });
  test('two are beside each other in a wide place, and one over the other in a high one', () => {
    expect([columnsFor(2, 1000, 600), columnsFor(2, 390, 700)]).toEqual([2, 1]);
  });
  test('no picture is cut to a slice', () => {
    expect([columnsFor(3, 1000, 600), columnsFor(6, 1000, 400)]).toEqual([2, 3]);
  });
  test('a very wide place has them all in a row, a very high one in a column', () => {
    expect([columnsFor(5, 3000, 200), columnsFor(5, 200, 3000)]).toEqual([5, 1]);
  });
  test('gaps that leave no room do no harm', () => {
    expect(columnsFor(9, 40, 40, 30)).toBeGreaterThanOrEqual(1);
  });
});

async function tile(props: Partial<Parameters<typeof ui.CallTile>[0]> = {}): Promise<void> {
  draw(ui.CallTile, { name: 'Ada', ...props });
  await flush(40);
}

describe('one person', () => {
  test('without a picture the letters of the name show', async () => {
    await tile();
    expect(tiles()).toEqual(['Ada']);
    expect([all('video').length, one('.najimu-face').textContent]).toEqual([0, 'A']);
  });
  test('a picture shows, always silent', async () => {
    const stream = fakeStream(fakeTrack('video'), fakeTrack('audio'));
    await tile({ stream });
    // Seen first, and given to the video after that
    await flush(40);
    const [video] = all('video') as HTMLVideoElement[];
    expect(playback.sourceOf(video ?? null) === stream).toBe(true);
    expect(video?.muted).toBe(true);
    // Nothing has arrived yet: who it is shows instead of a black box
    expect([one('video').className, one('.najimu-face').textContent]).toEqual([
      'najimu-picture is-waiting',
      'A',
    ]);
    video?.dispatchEvent(new Event('loadeddata'));
    await flush(40);
    expect([one('video').className, all('.najimu-face').length]).toEqual(['najimu-picture', 0]);
    await tile({ stream, cameraOff: true });
    expect(all('video')).toHaveLength(0);
    expect(playback.sourceOf(video ?? null)).toBeNull();
  });
  test('it follows the picture as it comes and goes', async () => {
    const stream = fakeStream();
    await tile({ stream });
    expect(all('video')).toHaveLength(0);
    // A track of a connection is there before anything arrives in it
    const track = fakeTrack('video', {}, true);
    stream.put(track);
    await flush(40);
    expect(all('video')).toHaveLength(0);
    track.muted = false;
    track.dispatchEvent(new Event('unmute'));
    await flush(40);
    expect(all('video')).toHaveLength(1);
    track.readyState = 'ended';
    track.dispatchEvent(new Event('ended'));
    await flush(40);
    expect(all('video')).toHaveLength(0);
  });
  test('the own picture is a mirror, the back camera and a screen are not', async () => {
    const stream = fakeStream(fakeTrack('video'));
    await tile({ stream, mine: true });
    expect(one('video').className).toContain('is-mirror');
    expect(tiles()).toEqual(['Ada (you)']);
    await tile({ stream, mine: true, mirrored: false });
    expect(one('video').className).not.toContain('is-mirror');
    await tile({ stream, mine: true, screen: true });
    expect(one('video').className).toContain('is-whole');
    expect(one('video').className).not.toContain('is-mirror');
    expect(tiles()).toEqual(['Screen of Ada (you)']);
  });
  test('what has to be known is there as words', async () => {
    await tile({ muted: true, handRaised: true, connection: 'weak', speaking: true });
    const { textContent, className } = one('.najimu-tile');
    ['Muted', 'Hand raised', 'Weak connection'].forEach((text) =>
      expect(textContent).toContain(text),
    );
    expect(className).toContain('is-speaking');
    await tile({ connection: 'lost' });
    expect(one('.najimu-tile').textContent).toContain('Connection lost');
    await tile({ connection: 'good' });
    expect(all('.najimu-mark')).toHaveLength(0);
  });
  test('the pin asks the app to change it', async () => {
    const onPinnedChange = mock<(pinned: boolean) => void>(() => undefined);
    await tile({ onPinnedChange });
    await press(pin('Ada'));
    await tile({ onPinnedChange, pinned: true });
    expect(pin('Ada').getAttribute('aria-pressed')).toBe('true');
    await press(pin('Ada'));
    expect(onPinnedChange.mock.calls).toEqual([[true], [false]]);
  });
});

const person = (name: string, more: Partial<Person> = {}): Person => ({
  id: name.toLowerCase(),
  name,
  ...more,
});
const ME = person('Me', { mine: true });
type GridProps = Parameters<typeof ui.CallGrid>[0];
async function grid(props: GridProps): Promise<void> {
  draw(ui.CallGrid, props);
  await flush(40);
}

describe('the people', () => {
  test('two people: the own one is in the corner, and nothing can be made larger', async () => {
    await grid({ people: [ME, person('Ada')] });
    expect(one('.najimu-corner').textContent).toContain('Me (you)');
    expect(one('.najimu-tiles').textContent).toContain('Ada');
    expect(all('button')).toHaveLength(0);
  });
  test('alone, the own one has the room', async () => {
    await grid({ people: [ME] });
    expect([all('.najimu-corner').length, tiles()]).toEqual([0, ['Me (you)']]);
  });
  test('more are a list, in as many columns as fit', async () => {
    await grid({ people: ['A', 'B', 'C', 'D', 'E'].map((name) => person(name)) });
    const list = one('ul');
    expect([list.getAttribute('aria-label'), list.children.length]).toEqual([
      'People in the call',
      5,
    ]);
    expect(list.style.getPropertyValue('--columns')).toBe('3');
    expect(list.style.getPropertyValue('--rows')).toBe('2');
  });
  test('one can be made large and small again, and the focus goes along', async () => {
    const onPinnedChange = mock<(pinned: string | null) => void>(() => undefined);
    await grid({ people: [person('Ada'), person('Ben'), ME], onPinnedChange });
    await press(pin('Ben'));
    expect(one('.najimu-large').dataset['person']).toBe('ben');
    expect(document.activeElement).toBe(pin('Ben'));
    await press(pin('Ben'));
    expect(all('.najimu-large')).toHaveLength(0);
    expect(document.activeElement).toBe(pin('Ben'));
    expect(onPinnedChange.mock.calls).toEqual([['ben'], [null]]);
  });
  test('the focus stays among the people when the one it was on is on another page', async () => {
    const people = ['A', 'B', 'C', 'D', 'E'].map((name) => person(name));
    await grid({ people, max: 2, pinned: 'e' });
    pin('E').focus();
    pin('E').click();
    await grid({ people, max: 2, pinned: null });
    expect(document.activeElement).toBe(pin('A'));
  });
  test('the app can decide who is large', async () => {
    const people = [person('Ada'), person('Ben'), ME];
    await grid({ people, pinned: 'ada' });
    expect(one('.najimu-large').dataset['person']).toBe('ada');
    await grid({ people, pinned: null });
    expect(all('.najimu-large')).toHaveLength(0);
    // Somebody who left
    await grid({ people, pinned: 'gone' });
    expect(all('.najimu-large')).toHaveLength(0);
  });
  test('a shared screen is large until the person says no, and the next one is again', async () => {
    const screen = person('Slides', { screen: true });
    await grid({ people: [person('Ada'), ME, screen] });
    expect(one('.najimu-large').dataset['person']).toBe('slides');
    await press(pin('Screen of Slides'));
    expect(all('.najimu-large')).toHaveLength(0);
    await grid({ people: [person('Ada'), ME, screen, person('Other', { screen: true })] });
    expect(one('.najimu-large').dataset['person']).toBe('slides');
  });
  test('beyond the most there are pages, and everyone is still heard', async () => {
    const people = ['A', 'B', 'C', 'D', 'E'].map((name) =>
      person(name, { stream: fakeStream(fakeTrack('audio')) }),
    );
    await grid({ people, max: 2 });
    expect([tiles(), all('audio').length]).toEqual([['A', 'B'], 5]);
    const audio = all('audio');
    expect(named('Previous people').getAttribute('aria-disabled')).toBe('true');
    await press(named('More people'));
    await press(named('More people'));
    expect([tiles(), one('[role="status"]').textContent]).toEqual([['E'], '3 of 3']);
    expect(all('audio')).toEqual(audio);
    // At the end another press does nothing, and the button keeps the focus
    await press(named('More people'));
    expect([tiles(), document.activeElement]).toEqual([['E'], named('More people')]);
    // The others left
    await grid({ people: people.slice(0, 3), max: 2 });
    expect(tiles()).toEqual(['C']);
  });
  test('the own sound is not played', async () => {
    const stream = fakeStream(fakeTrack('audio'));
    await grid({ people: [person('Me', { mine: true, stream }), person('Ada')] });
    expect(all('audio')).toHaveLength(0);
  });
});
