/** @jsxImportSource #jsx */
import { CallDevices, CallLobby, type CallLobbyProps } from '@najimu/chat/preact';
import { FormField, TextField } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { useStandIns } from '../shared/standInCall';

/**
 * The screen before a call: how the person looks, whether they are heard, and the button that joins.
 *
 * - Give it the `stream` of `useCallMedia`. The line below the picture moves with the microphone
 * - Between the picture and the button goes what the call needs: `CallDevices`, a field for the name
 * - It is a form: Enter in a field joins too
 */
const meta: Meta<CallLobbyProps> = {
  title: 'Chat and calls/CallLobby',
  id: 'components-calllobby',
  parameters: { place: 480 },
  component: CallLobby,
  subcomponents: { CallDevices },
  args: { label: 'Weekly meeting', name: 'Chika' },
  argTypes: {
    stream: { control: false },
    children: { control: false },
    onJoin: { control: false },
    onMuteChange: { control: false },
    onCameraOffChange: { control: false },
  },
};
export default meta;

function Before(props: CallLobbyProps) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [joined, setJoined] = useState(false);
  const [me] = useStandIns([{ id: 'chika', name: props.name }]);
  return (
    <>
      <CallLobby
        {...props}
        stream={me?.stream}
        muted={muted}
        onMuteChange={setMuted}
        cameraOff={cameraOff}
        onCameraOffChange={setCameraOff}
        onJoin={() => setJoined(true)}
      >
        <FormField label="Your name">
          {(control) => <TextField {...control} defaultValue={props.name} />}
        </FormField>
      </CallLobby>
      <p role="status">{joined ? 'You are in the call' : ''}</p>
    </>
  );
}

export const Default: StoryObj<CallLobbyProps> = {
  render: (args) => <Before {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const camera = canvas.getByRole('button', { name: 'Camera off' });
    await userEvent.click(camera);
    await expect(camera).toHaveAttribute('aria-pressed', 'true');
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your name' }), '{Enter}');
    await expect(canvas.getByText('You are in the call')).toBeVisible();
  }),
};
