/** @jsxImportSource #jsx */
import {
  CallControls,
  CallGrid,
  CallSound,
  CallTile,
  VideoCall,
  type CallPerson,
  type VideoCallProps,
} from '@najimu/chat/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { useStandIns } from '../shared/standInCall';

const ADA: CallPerson = { id: 'ada', name: 'Ada', speaking: true };
const BEN: CallPerson = { id: 'ben', name: 'Ben', muted: true };
const CHIKA: CallPerson = { id: 'chika', name: 'Chika', handRaised: true };
const DAN: CallPerson = { id: 'dan', name: 'Dan', connection: 'weak' };
const EVE: CallPerson = { id: 'eve', name: 'Eve', cameraOff: true, muted: true };
const ME: CallPerson = { id: 'me', name: 'Sora', mine: true };

/**
 * A call with a picture: the people, as large as the place allows, and the buttons below them.
 *
 * - The app makes the connection (WebRTC, or a service for calls) and gives the `stream` of each person. The
 *   component shows the pictures and plays the sound. It sends nothing anywhere
 * - With two people the own picture is small in a corner. A shared screen is large by itself, and any other
 *   can be made large with the pin
 * - Each button is there only with its call: `onMuteChange`, `onCameraOffChange`, `onSharingChange`,
 *   `onHandRaisedChange`, `onEnd`
 * - `useCallMedia` opens the microphone and the camera, and `useScreenShare` the screen
 * - It fills the height that it is given
 *
 * The people of the stories are drawings, and your camera and microphone stay off.
 */
const meta: Meta<VideoCallProps> = {
  title: 'Chat and calls/VideoCall',
  id: 'components-videocall',
  component: VideoCall,
  subcomponents: { CallGrid, CallTile, CallControls, CallSound },
  args: { label: 'Weekly meeting', people: [ADA, ME] },
  argTypes: {
    state: { control: 'select', options: ['calling', 'connecting', 'on', 'reconnecting', 'ended'] },
    people: { control: false },
    devices: { control: false },
    actions: { control: false },
    onPinnedChange: { control: false },
    onMuteChange: { control: false },
    onCameraOffChange: { control: false },
    onSharingChange: { control: false },
    onHandRaisedChange: { control: false },
    onEnd: { control: false },
  },
};
export default meta;

function Scripted(props: VideoCallProps) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const own = { muted, cameraOff, handRaised };
  const people = useStandIns(
    props.people.map((one) => (one.mine === true ? { ...one, ...own } : one)),
  );
  return (
    <div style={{ height: '480px' }}>
      <VideoCall
        {...props}
        {...(isOver ? { state: 'ended' } : {})}
        people={people}
        muted={muted}
        onMuteChange={setMuted}
        cameraOff={cameraOff}
        onCameraOffChange={setCameraOff}
        handRaised={handRaised}
        onHandRaisedChange={setHandRaised}
        onEnd={() => setIsOver(true)}
      />
    </div>
  );
}

export const Default: StoryObj<VideoCallProps> = {
  render: (args) => <Scripted {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const mute = canvas.getByRole('button', { name: 'Mute' });
    await userEvent.click(mute);
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('group', { name: 'Sora (you)' })).toHaveTextContent('Muted');
    await userEvent.click(canvas.getByRole('button', { name: 'Leave the call' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('The call is over'));
  }),
};

/** More people: the tiles are as large as they can be. A line goes around who speaks, and what has to be known stands on the tile. */
export const Meeting: StoryObj<VideoCallProps> = {
  args: { people: [ADA, BEN, CHIKA, DAN, EVE, ME], title: 'Weekly meeting' },
  render: (args) => <Scripted {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    // The pin makes one large, and the focus goes along with it
    await userEvent.click(canvas.getByRole('button', { name: 'Show large: Ben' }));
    const pin = canvas.getByRole('button', { name: 'Show large: Ben' });
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await expect(pin).toHaveFocus();
    await userEvent.click(pin);
    await expect(canvas.getByRole('button', { name: 'Show large: Ben' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  }),
};

/** A shared screen is one more of the `people`, with `screen`: it is large by itself and never cut. */
export const SharedScreen: StoryObj<VideoCallProps> = {
  args: {
    people: [{ id: 'ada-slides', name: 'Ada', screen: true }, ADA, BEN, CHIKA, ME],
    caption: 'This is where we were last month.',
  },
  render: (args) => <Scripted {...args} />,
};

const CROWD: readonly CallPerson[] = [
  ADA,
  BEN,
  CHIKA,
  DAN,
  EVE,
  ME,
  ...Array.from({ length: 24 }, (_, at) => ({
    id: `guest-${String(at)}`,
    name: `Guest ${String(at + 1)}`,
    muted: true,
  })),
];

/** Beyond `max` tiles the others are on further pages. All of them are heard. */
export const Many: StoryObj<VideoCallProps> = {
  args: { people: CROWD },
  render: (args) => <Scripted {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('1 of 4')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'More people' }));
    await expect(canvas.getByText('2 of 4')).toBeVisible();
  }),
};

/** Nobody answered yet. `stateLabel` gives other words for the state. */
export const Calling: StoryObj<VideoCallProps> = {
  args: { label: 'Call with Ada', state: 'calling', people: [ME] },
  render: (args) => <Scripted {...args} />,
};

/** The camera and the microphone were not allowed. What to do next is said, and the buttons try again. */
export const Refused: StoryObj<VideoCallProps> = {
  args: { microphoneError: 'denied', cameraError: 'denied' },
  render: (args) => <Scripted {...args} />,
};
