/** @jsxImportSource #jsx */
import { Chat, ChatInput, ChatMessage, ChatMessages } from '@najimu/chat/preact';
import {
  MiniWindowHost,
  MiniWindowSlot,
  StageLayout,
  useMiniWindow,
  Video,
  type StageLayoutProps,
} from '@najimu/media/preact';
import { Button, Heading, Muted, Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useEffect, useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { SAMPLE_MP4, SAMPLE_WEBM } from '../shared/sampleVideo';

type Line = { id: number; name: string; text: string; mine?: boolean };
const LINES: Line[] = [
  { id: 1, name: 'Grace', text: 'Hello from Lisbon!' },
  { id: 2, name: 'Chloé', text: 'The square is on its way' },
  { id: 3, name: 'Ada', text: 'How long does it take to get to the other side?' },
  { id: 4, name: 'Grace', text: 'Eight seconds' },
];

/** The chat beside the video. What is sent stays on the page. */
function LiveChat() {
  const [lines, setLines] = useState(LINES);
  const send = (text: string): void =>
    setLines((all) => [...all, { id: all.length + 1, name: 'You', text, mine: true }]);
  return (
    <Chat>
      <ChatMessages label="Messages" compact>
        {lines.map(({ id, name, text, mine = false }) => (
          <ChatMessage key={id} name={name} mine={mine}>
            {text}
          </ChatMessage>
        ))}
      </ChatMessages>
      <ChatInput label="Message" placeholder="Say something" onSend={send} />
    </Chat>
  );
}

const SOURCES = [
  { src: SAMPLE_WEBM, type: 'video/webm' },
  { src: SAMPLE_MP4, type: 'video/mp4' },
];

function About() {
  return (
    <Stack gap="s">
      <Heading level={2}>A square on its way</Heading>
      <Muted>It crosses a dark picture from the left to the right.</Muted>
    </Stack>
  );
}

function Watch(props: StageLayoutProps) {
  const [wide, setWide] = useState(props.wide ?? false);
  return (
    <StageLayout
      {...props}
      wide={wide}
      stage={
        <Video
          title="A square on its way"
          sources={SOURCES}
          theater={wide}
          onTheaterChange={setWide}
        />
      }
      aside={<LiveChat />}
    >
      <About />
    </StageLayout>
  );
}

/**
 * A large stage with something beside it, as on the page of a live video: the video, its chat, and the
 * description below.
 *
 * - `stage` can be anything: a `Video`, a call, slides, or a `MiniWindowSlot`
 * - `aside` can be closed and opened again, and keeps what was typed in it. In a narrow place it is below
 *   the stage
 * - `wide` is the theater view. The button is in the player: `onTheaterChange` of the `Video` sets it
 */
const meta: Meta<StageLayoutProps> = {
  title: 'Pictures, video and sound/StageLayout',
  id: 'components-stagelayout',
  component: StageLayout,
  args: { asideLabel: 'Chat' },
  argTypes: {
    stage: { control: false },
    aside: { control: false },
    asideOpen: { control: false },
    children: { control: false },
  },
  render: (args) => <Watch {...args} />,
};
export default meta;

export const Default: StoryObj<StageLayoutProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.type(field, 'Nice{Enter}');
    await expect(await canvas.findByText('Nice')).toBeVisible();
    await userEvent.type(field, 'A draft');
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    const open = await canvas.findByRole('button', { name: 'Chat' });
    await waitFor(() => expect(open).toHaveFocus());
    await userEvent.click(open);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Close' })).toHaveFocus());
    await expect(field).toHaveValue('A draft');
  }),
};

/** The stage takes the whole width. Where there is not room for both, the chat goes below it. */
export const Theater: StoryObj<StageLayoutProps> = { args: { wide: true } };

/** `defaultAsideOpen={false}`: a button opens it. */
export const Closed: StoryObj<StageLayoutProps> = { args: { defaultAsideOpen: false } };

function Playing(props: StageLayoutProps) {
  const [wide, setWide] = useState(false);
  const { show } = useMiniWindow();
  const [isOn, setIsOn] = useState(true);
  useEffect(() => {
    if (!isOn) return;
    show({
      name: 'square',
      // Not the name of the player in it: screen readers list both
      title: 'The square',
      content: (
        <Video
          title="A square on its way"
          sources={SOURCES}
          theater={wide}
          onTheaterChange={setWide}
        />
      ),
      onClose: () => setIsOn(false),
    });
  }, [isOn, show, wide]);
  return (
    <StageLayout
      {...props}
      wide={wide}
      stage={
        <MiniWindowSlot name="square">
          <Button onClick={() => setIsOn(true)}>Play</Button>
        </MiniWindowSlot>
      }
      aside={<LiveChat />}
    >
      <About />
    </StageLayout>
  );
}

/** With a `MiniWindowSlot` as the stage, the player has a button for the small window, and goes there when scrolled away. It starts at the left, where it does not cover the chat. */
export const SmallWindow: StoryObj<StageLayoutProps> = {
  name: 'Small window',
  render: (args) => (
    <MiniWindowHost corner="bottom-start">
      <Playing {...args} />
    </MiniWindowHost>
  ),
  play: inEnglish(async ({ canvas, canvasElement, userEvent }) => {
    const dock = await canvas.findByRole('button', { name: 'Small window' });
    const video = canvasElement.querySelector('video');
    await userEvent.click(dock);
    const edge = await canvas.findByRole('separator', { name: 'Resize The square' });
    // The same one goes on playing: a new one would start anew
    await expect(canvasElement.querySelector('video')).toBe(video);
    edge.focus();
    // Again until it is heard: the edge listens a moment after it is drawn
    await waitFor(async () => {
      await userEvent.keyboard('{Home}');
      await expect(edge).toHaveAttribute('aria-valuenow', '240');
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Back to its place' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Small window' })).toBeVisible());
    await expect(canvasElement.querySelector('video')).toBe(video);
  }),
};
