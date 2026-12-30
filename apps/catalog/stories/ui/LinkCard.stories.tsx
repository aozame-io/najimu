/** @jsxImportSource #jsx */
import { Chat, ChatInput, ChatMessage, ChatMessages, ChatText } from '@najimu/chat/preact';
import { CloseIcon } from '@najimu/icons';
import { Avatar, IconButton, LinkCard, Stack, type LinkCardProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { CUP, HILLS } from '../shared/pictures';

import s from '../shared/layout.module.css';

/**
 * A link with what the page behind it says about itself, for where people paste links: messages, notes,
 * comments.
 *
 * - The app asks for the page on its server and hands over what it read. This component asks nobody
 * - The whole card can be pressed, and the title is the link. A page that says nothing is its address
 * - The host always stands there, because a page can call itself what it likes
 * - An address that is no web address, such as a script, cannot be followed
 * - `ShareTags` is the other end: what your own pages say when their link is pasted elsewhere
 */
const meta: Meta<LinkCardProps> = {
  title: 'Data/LinkCard',
  id: 'components-linkcard',
  parameters: { place: 640 },
  component: LinkCard,
  args: {
    href: 'https://www.example.com/beans',
    title: 'Coffee beans, roasted this morning',
    description: 'Two kinds from small farms, sent on the day they are roasted.',
    siteName: 'Example Shop',
    image: CUP,
  },
  argTypes: {
    card: { options: ['small', 'large'], control: 'inline-radio' },
    actions: { control: false },
  },
};
export default meta;

/** A square picture beside the words. */
export const Default: StoryObj<LinkCardProps> = {
  play: inEnglish(async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Coffee beans, roasted this morning' });
    await expect(link).toHaveAttribute('href', 'https://www.example.com/beans');
    await expect(canvas.getByText('example.com')).toBeVisible();
  }),
};

/** The picture above the words, in the shape that most sites make their pictures for. */
export const Large: StoryObj<LinkCardProps> = { args: { card: 'large', image: HILLS } };

/** Many pages have no picture, or say nothing at all. A picture that is gone leaves no hole. */
export const LittleKnown: StoryObj<LinkCardProps> = {
  render: (args) => (
    <Stack>
      <LinkCard {...args} image={undefined} />
      <LinkCard {...args} image="data:image/png;base64,AA==" />
      <LinkCard href={args.href} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('img')).toHaveLength(0));
  },
};

/** While the server is asking. The address is there from the start. */
export const Loading: StoryObj<LinkCardProps> = {
  args: { title: undefined, description: undefined, image: undefined, loading: true },
};

/** Below the message with the link. Before it is sent, a button takes the card away. */
export const InAMessage: StoryObj<LinkCardProps> = {
  render: (args) => (
    <Chat className={s['chat']}>
      <ChatMessages label="Design team">
        <ChatMessage
          name="Ada Lovelace"
          named
          time="10:42"
          avatar={<Avatar name="Ada Lovelace" size="s" isNamed />}
        >
          <Stack>
            <ChatText>https://www.example.com/beans</ChatText>
            <LinkCard {...args} target="_blank" rel="nofollow ugc" />
          </Stack>
        </ChatMessage>
      </ChatMessages>
      <Stack>
        <LinkCard {...args} actions={<IconButton icon={<CloseIcon />} label="Remove" />} />
        <ChatInput label="Message" onSend={() => undefined} />
      </Stack>
    </Chat>
  ),
};
