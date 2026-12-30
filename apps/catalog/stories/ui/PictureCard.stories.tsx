/** @jsxImportSource #jsx */
import { Grid, PictureCard, type PictureCardProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { CUP, HILLS } from '../shared/pictures';

/**
 * A picture with its name below, all of which can be pressed: a template, a slide, a theme.
 *
 * - `current` is the one that is shown now, `pressed` one that is chosen. Both have a thick line
 * - The picture is for the eye alone: what it shows has to be in the words
 * - Attributes of a `<button>`, such as `onPointerDown` and `onKeyDown`, go to it: to drag it
 * - As wide as its place: put them in a `Grid`
 * - `size="s"` for a narrow place, up to about 160px
 * - To choose one in a form, use `ChoiceCard`
 */
const meta: Meta<PictureCardProps> = {
  title: 'Data/PictureCard',
  id: 'components-picturecard',
  component: PictureCard,
  parameters: { place: 240 },
  args: { picture: <img src={HILLS} alt="" />, title: 'Hills', onClick: fn() },
  argTypes: { picture: { control: false } },
};
export default meta;

export const Default: StoryObj<PictureCardProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Hills' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  }),
};

const CARDS = [
  { name: 'Hills', more: 'Changed today', src: HILLS },
  { name: 'Cup', more: 'Changed yesterday', src: CUP },
  { name: 'Hills in the evening, seen from the house', more: 'Changed in May', src: HILLS },
];

function Cards(props: PictureCardProps & { stays?: boolean }) {
  const { stays = false, ...rest } = props;
  const [chosen, setChosen] = useState('Hills');
  return (
    <Grid column="s">
      {CARDS.map(({ name, more, src }) => (
        <PictureCard
          key={name}
          {...rest}
          picture={<img src={src} alt="" />}
          title={name}
          {...(stays ? { pressed: name === chosen } : { current: name === chosen })}
          onClick={() => setChosen(name)}
        >
          {more}
        </PictureCard>
      ))}
    </Grid>
  );
}

/** Press one to go to it. */
export const Current: StoryObj<PictureCardProps> = {
  parameters: { place: 720 },
  render: (args) => <Cards {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const card = canvas.getByRole('button', { name: /^Cup/u });
    await userEvent.click(card);
    await expect(card).toHaveAttribute('aria-current', 'true');
  }),
};

/** In a narrow panel: more of the name has room. */
export const Small: StoryObj<PictureCardProps> = {
  parameters: { place: 100 },
  args: { size: 's', title: 'Hills at dusk', children: 'Today' },
};

/** The chosen one stays pressed. */
export const Pressed: StoryObj<PictureCardProps> = {
  parameters: { place: 720 },
  args: { ratio: 4 / 3 },
  render: (args) => <Cards {...args} stays />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const card = canvas.getByRole('button', { name: /^Cup/u });
    await userEvent.click(card);
    await expect(card).toHaveAttribute('aria-pressed', 'true');
  }),
};
