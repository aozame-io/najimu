/** The screens around a call: its buttons, the check before it, the devices, and somebody who calls. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';
import { fakeDevices, fakePlayback, fakeStream, fakeTrack } from './fakeCall';

setupDom();
const ui = await import('../src/index');
const { enCall, jaCall, zhHansCall } = await import('../src/calls/wordsCall');

let playback: ReturnType<typeof fakePlayback>;
beforeEach(() => {
  playback = fakePlayback();
});
afterEach(async () => {
  clear();
  await flush(40);
  playback.restore();
});

const ADA = { id: 'ada', name: 'Ada' };
const ME = { id: 'me', name: 'Me', mine: true };
type CallProps = Parameters<typeof ui.VideoCall>[0];
async function call(props: Partial<CallProps> = {}): Promise<void> {
  draw(ui.VideoCall, { label: 'Weekly meeting', people: [ADA, ME], ...props });
  await flush(40);
}
const state = (): string | undefined => one('.najimu-state').textContent;

describe('the call', () => {
  test('it has a name, and only the buttons that do something', async () => {
    await call();
    expect(one('section').getAttribute('aria-label')).toBe('Weekly meeting');
    expect(all('button')).toHaveLength(0);
  });
  test('each button asks the app to change it', async () => {
    const said: string[] = [];
    const say =
      (what: string) =>
      (on: boolean): void =>
        void said.push(`${what} ${String(on)}`);
    await call({
      onMuteChange: say('mute'),
      cameraOff: true,
      onCameraOffChange: say('camera off'),
      onSharingChange: say('sharing'),
      handRaised: true,
      onHandRaisedChange: say('hand'),
      onEnd: () => void said.push('end'),
      actions: 'more',
    });
    expect(all('button').map((el) => [el.title, el.getAttribute('aria-pressed')])).toEqual([
      ['Mute', 'false'],
      ['Camera off', 'true'],
      ['Share the screen', 'false'],
      ['Raise hand', 'true'],
      ['Leave the call', null],
    ]);
    all('button').forEach((button) => {
      button.click();
    });
    expect(said).toEqual(['mute true', 'camera off false', 'sharing true', 'hand false', 'end']);
  });
  test('the devices are behind a button', async () => {
    await call({ devices: 'lists' });
    expect(named('Microphone and camera').tagName).toBe('BUTTON');
    expect(one('[role="dialog"]').textContent).toBe('lists');
  });
  test('each state has its words, and a call that goes on has none', async () => {
    const said: (string | undefined)[] = [];
    // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ描いて読む
    for (const now of ['on', 'calling', 'connecting', 'reconnecting', 'ended'] as const) {
      // oxlint-disable-next-line no-await-in-loop -- 同上
      await call({ state: now });
      said.push(state());
    }
    expect(said).toEqual([
      '',
      'Calling…',
      'Connecting…',
      'The connection was lost. Connecting again…',
      'The call is over',
    ]);
    await call({ state: 'calling', stateLabel: 'Waiting for Ada' });
    expect(state()).toBe('Waiting for Ada');
    await call({ people: [ME] });
    expect(state()).toBe('Nobody else is here yet');
  });
  test('what is said shows as text, and is not read out by itself', async () => {
    await call({ caption: 'Good morning.', title: '12:30' });
    const caption = one('.najimu-caption');
    expect(caption.textContent).toBe('Good morning.');
    expect(caption.closest('[role="status"], [role="alert"], [aria-live]')).toBeNull();
    expect(one('.najimu-title').textContent).toBe('12:30');
    // Between two sentences the line stays, so that the pictures do not jump
    await call({ caption: '' });
    expect(all('.najimu-caption')).toHaveLength(1);
    await call();
    expect(all('.najimu-caption')).toHaveLength(0);
  });
  test('what went wrong is an alert with what to do', async () => {
    await call();
    expect(one('[role="alert"]').textContent).toBe('');
    await call({ microphoneError: 'denied', cameraError: 'busy', error: 'The server is full.' });
    expect(all('[role="alert"] > p').map(({ textContent }) => textContent.split('.')[0])).toEqual([
      'The microphone is not allowed',
      'The camera stopped, or another app is using it',
      'The server is full',
    ]);
  });
});

describe('before the call', () => {
  type LobbyProps = Parameters<typeof ui.CallLobby>[0];
  async function lobby(props: Partial<LobbyProps> = {}): Promise<void> {
    draw(ui.CallLobby, { label: 'Meeting', name: 'Sora', onJoin: () => undefined, ...props });
    await flush(40);
  }
  const submit = (): boolean =>
    one('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

  test('it is a form that joins, and never leaves the page', async () => {
    const onJoin = mock(() => undefined);
    await lobby({ onJoin, children: 'more' });
    expect(one('.najimu-tile').getAttribute('aria-label')).toBe('Sora (you)');
    expect(submit()).toBe(false);
    expect(onJoin).toHaveBeenCalledTimes(1);
    await lobby({ onJoin, busy: true });
    expect(submit()).toBe(false);
    expect(onJoin).toHaveBeenCalledTimes(1);
  });
  test('the button has the words of the app', async () => {
    await lobby();
    expect(one('button[type="submit"]').textContent).toBe('Join');
    await lobby({ joinLabel: 'Start the call' });
    expect(one('button[type="submit"]').textContent).toBe('Start the call');
  });
  test('the level of the microphone has a name and a value', async () => {
    await lobby({ stream: fakeStream(fakeTrack('audio')) });
    const level = one('[role="meter"]');
    expect(
      ['aria-label', 'aria-valuenow', 'aria-valuemax'].map((a) => level.getAttribute(a)),
    ).toEqual(['Level of the microphone', '0', '10']);
  });
});

describe('which device', () => {
  type DevicesProps = Parameters<typeof ui.CallDevices>[0];
  let devices: ReturnType<typeof fakeDevices>;
  beforeEach(() => {
    devices = fakeDevices();
  });
  afterEach(() => {
    clear();
    devices.restore();
  });
  const choose = async (props: DevicesProps): Promise<void> => {
    draw(ui.CallDevices, props);
    await flush(40);
  };
  const options = (): string[][] =>
    all('select').map((el) => [...el.querySelectorAll('option')].map(({ text }) => text));
  const every: DevicesProps = {
    onMicrophoneChange: () => undefined,
    onCameraChange: () => undefined,
    onSpeakerChange: () => undefined,
  };

  test('before anything was allowed there is nothing to see', async () => {
    devices.list = [{ kind: 'audioinput', deviceId: '', label: '' }];
    await choose(every);
    expect(all('select')).toHaveLength(0);
  });
  test('each kind has its list, kept up to date, and one without a name has a number', async () => {
    const mic = { kind: 'audioinput', deviceId: 'm1', label: 'Desk' } as const;
    const cam = { kind: 'videoinput', deviceId: 'c1', label: '' } as const;
    const out = { kind: 'audiooutput', deviceId: 's1', label: 'Headset' } as const;
    devices.list = [mic, cam, out];
    await choose(every);
    expect(options()).toEqual([['Desk'], ['Camera 1'], ['Headset']]);
    devices.plug([mic, { ...mic, deviceId: 'm2', label: 'Ear' }, out]);
    await flush(40);
    expect(options()).toEqual([['Desk', 'Ear'], ['Headset']]);
  });
  test('they are read again when a device begins to be used', async () => {
    await choose({ onCameraChange: () => undefined });
    expect(options()).toEqual([]);
    devices.list = [{ kind: 'videoinput', deviceId: 'c1', label: 'Front' }];
    await choose({ onCameraChange: () => undefined, camera: 'c1' });
    expect(options()).toEqual([['Front']]);
  });
  test('choosing one tells its id', async () => {
    const onCameraChange = mock<(id: string) => void>(() => undefined);
    devices.list = ['c1', 'c2'].map((deviceId) => ({
      kind: 'videoinput',
      deviceId,
      label: deviceId,
    }));
    await choose({ camera: 'c2', onCameraChange });
    const [select] = all('select') as HTMLSelectElement[];
    if (select === undefined) throw new Error('no list');
    expect(select.value).toBe('c2');
    select.value = 'c1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onCameraChange.mock.calls).toEqual([['c1']]);
  });
});

describe('somebody calls', () => {
  test('who it is is read out, and each button has its call', async () => {
    const said: string[] = [];
    draw(ui.IncomingCall, {
      name: 'Ada',
      detail: 'Design team',
      onAnswer: () => said.push('yes'),
      onAnswerWithoutCamera: () => said.push('voice'),
      onDecline: () => said.push('no'),
    });
    await flush(40);
    expect(one('[role="alert"]').textContent).toBe('Ada is calling');
    expect(document.activeElement).toBe(document.body);
    all('button').forEach((button) => {
      button.click();
    });
    expect(said).toEqual(['yes', 'voice', 'no']);
  });
  test('without a way to answer without the camera there is no button for it', async () => {
    draw(ui.IncomingCall, {
      name: 'Ada',
      onAnswer: () => undefined,
      onDecline: () => undefined,
    });
    await flush(40);
    expect(all('button').map(({ textContent }) => textContent)).toEqual(['Answer', 'Decline']);
  });
});

test('a call has its words in each language, each its own', () => {
  const say = (words: typeof enCall): string[] =>
    Object.values(words).map((word) => {
      if (typeof word === 'string') return word;
      return word.length === 2
        ? (word as (a: number, b: number) => string)(2, 3)
        : (word as (name: string) => string)('Ada');
    });
  const [en, ja, zh] = [say(enCall), say(jaCall), say(zhHansCall)];
  expect([ja.length, zh.length]).toEqual([en.length, en.length]);
  en.forEach((text, at) => {
    expect(ja[at]).not.toBe(text);
    expect(zh[at]).not.toBe(text);
  });
});
