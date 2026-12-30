/** @jsxImportSource #jsx */
import { EllipsisIcon, FileIcon, ImageIcon, StarIcon } from '@najimu/icons';
import { IconButton, List, RowButton, type RowButtonProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

/**
 * A row that can be pressed, as wide as its place.
 *
 * - `current` is the one that is shown now, `pressed` one that stays on. Screen readers hear both
 * - A long title goes on in the next line. With `truncate` it ends with dots
 * - `actions` are buttons of their own at the end
 * - Attributes of a `<button>`, such as `onPointerDown`, go to the button in it
 * - Put many of them in a `List`. Rows that lead to pages are a `NavList`
 */
const meta: Meta<RowButtonProps> = {
  title: 'Data/RowButton',
  id: 'components-rowbutton',
  component: RowButton,
  parameters: { place: 360 },
  args: { title: 'Background', icon: <ImageIcon />, onClick: fn() },
  argTypes: {
    icon: { control: false },
    actions: { control: false },
    size: { options: ['s', 'm', 'l'], control: 'inline-radio' },
  },
};
export default meta;

export const Default: StoryObj<RowButtonProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Background' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  }),
};

type Row = { id: string; more: string };
const ROWS: Row[] = [
  { id: 'Cover', more: 'Changed 2 minutes ago' },
  { id: 'Prices for the summer, with those of the two new kinds', more: 'Changed yesterday' },
  { id: 'Addresses', more: 'Changed in May' },
];

function Rows(props: RowButtonProps) {
  const [current, setCurrent] = useState('Cover');
  return (
    <List label="Pages" items={ROWS}>
      {({ id, more }) => (
        <RowButton
          {...props}
          icon={<FileIcon />}
          title={id}
          current={id === current}
          onClick={() => setCurrent(id)}
          actions={<IconButton icon={<EllipsisIcon />} label={`More about ${id}`} />}
        >
          {more}
        </RowButton>
      )}
    </List>
  );
}

/** A second line, and a button of its own at the end. Press a row to go to it. */
export const InAList: StoryObj<RowButtonProps> = {
  render: (args) => <Rows {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const row = canvas.getByRole('button', { name: /^Addresses/u });
    await expect(row).not.toHaveAttribute('aria-current');
    await userEvent.click(row);
    await expect(row).toHaveAttribute('aria-current', 'true');
  }),
};

/** Long titles end with dots, and the whole of them is in the tooltip. */
export const Truncated: StoryObj<RowButtonProps> = {
  render: (args) => <Rows {...args} truncate />,
};

function Toggles(props: RowButtonProps) {
  const [on, setOn] = useState<readonly string[]>(['Comments']);
  return (
    <div>
      {['Comments', 'Notes', 'Changes'].map((name) => (
        <RowButton
          key={name}
          {...props}
          icon={<StarIcon />}
          title={name}
          pressed={on.includes(name)}
          onClick={() =>
            setOn(on.includes(name) ? on.filter((one) => one !== name) : [...on, name])
          }
        />
      ))}
    </div>
  );
}

/** Each stays on until it is pressed again. */
export const Pressed: StoryObj<RowButtonProps> = {
  render: (args) => <Toggles {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const row = canvas.getByRole('button', { name: 'Notes' });
    await expect(row).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(row);
    await expect(row).toHaveAttribute('aria-pressed', 'true');
  }),
};

/** For a narrow panel. Under a finger the rows are higher than under a mouse. */
export const Small: StoryObj<RowButtonProps> = {
  args: { size: 's' },
  render: (args) => <Toggles {...args} />,
};
