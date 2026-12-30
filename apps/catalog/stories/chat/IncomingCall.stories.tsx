/** @jsxImportSource #jsx */
import { IncomingCall, type IncomingCallProps } from '@najimu/chat/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

/**
 * Somebody calls: who it is, and the buttons to answer and to decline.
 *
 * - It is read out when it comes, and leaves the focus where the person is working
 * - Start the microphone and the camera in `onAnswer`: browsers want a press for that
 * - The app rings, puts it over the page, and takes it away
 */
const meta: Meta<IncomingCallProps> = {
  title: 'Chat and calls/IncomingCall',
  id: 'components-incomingcall',
  component: IncomingCall,
  args: { name: 'Ada', detail: 'Design team' },
  argTypes: {
    onAnswer: { control: false },
    onAnswerWithoutCamera: { control: false },
    onDecline: { control: false },
  },
};
export default meta;

function Ringing(props: IncomingCallProps) {
  const [told, setTold] = useState('');
  return (
    <div>
      <IncomingCall
        {...props}
        onAnswer={() => setTold('Answered')}
        onAnswerWithoutCamera={() => setTold('Answered without the camera')}
        onDecline={() => setTold('Declined')}
      />
      <p role="status">{told}</p>
    </div>
  );
}

export const Default: StoryObj<IncomingCallProps> = {
  render: (args) => <Ringing {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Ada is calling');
    await userEvent.click(canvas.getByRole('button', { name: 'Decline' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Declined');
  }),
};
