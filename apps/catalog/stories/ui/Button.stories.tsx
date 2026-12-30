/** @jsxImportSource #jsx */
import { ResetIcon } from '@najimu/icons';
import { Button, ButtonGroup, ButtonLink, IconButton, type ButtonProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { Dense, Heights, InUse, Kinds } from './buttons/kinds';

/**
 * A button for an action. Its label is a verb that says what will happen.
 *
 * - `emphasis="strong"` is for the one action that matters most in a view. `danger` is for what cannot
 *   be undone
 * - `quiet` is for bars and rows: no frame until it is pointed at. In a narrow row, add `size="s"`
 * - A button that sends a form needs `type="submit"`. Without it, it is a `button`
 * - To open or close a dialog, give `opens` / `closes` the `id` of the dialog instead of using
 *   `onClick`
 * - While people wait after a press, `busy`: the focus stays, and another press does nothing
 * - In tight places such as rows and tables, use `IconButton`. For a link that looks like a button,
 *   use `ButtonLink`
 * - Buttons for one thing, such as back and forward, can be joined in a `ButtonGroup`. Give it a
 *   `label` that says what they share
 */
const meta: Meta<ButtonProps> = {
  title: 'Components/Button',
  parameters: { place: 'center' },
  component: Button,
  subcomponents: { ButtonLink, IconButton, ButtonGroup },
  args: {
    children: 'Save',
    emphasis: 'normal',
    tone: 'neutral',
    size: 'm',
    disabled: false,
    busy: false,
    onClick: fn(),
  },
  argTypes: {
    emphasis: { options: ['strong', 'normal', 'quiet'], control: 'inline-radio' },
    tone: { options: ['neutral', 'danger'], control: 'inline-radio' },
    size: { options: ['s', 'm', 'l'], control: 'inline-radio' },
  },
};
export default meta;

export const Default: StoryObj<ButtonProps> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  }),
};
export const Primary: StoryObj<ButtonProps> = { args: { emphasis: 'strong' } };
export const Danger: StoryObj<ButtonProps> = { args: { tone: 'danger', children: 'Delete' } };
export const Quiet: StoryObj<ButtonProps> = { args: { emphasis: 'quiet', children: 'Run tests' } };
export const Small: StoryObj<ButtonProps> = { args: { size: 's', children: 'Exclude' } };
export const Disabled: StoryObj<ButtonProps> = { args: { disabled: true } };
export const Busy: StoryObj<ButtonProps> = {
  args: { busy: true, emphasis: 'strong' },
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(button).toHaveFocus();
  }),
};
export const IconOnly: StoryObj<ButtonProps> = {
  render: ({ onClick }) => (
    <IconButton icon={<ResetIcon />} label="Reset all controls" onClick={onClick} />
  ),
};
/** `pressed` is for one that stays on, such as a filter that is in use. */
export const IconOnlyPressed: StoryObj<ButtonProps> = {
  render: ({ onClick }) => (
    <>
      <IconButton icon={<ResetIcon />} label="Follow the page" pressed onClick={onClick} />
      <IconButton icon={<ResetIcon />} label="Repeat" pressed={false} onClick={onClick} />
    </>
  ),
  play: inEnglish(async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Follow the page', pressed: true }),
    ).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Repeat', pressed: false })).toBeVisible();
  }),
};
export const IconOnlyBusy: StoryObj<ButtonProps> = {
  render: ({ onClick }) => (
    <IconButton icon={<ResetIcon />} label="Reset all controls" busy onClick={onClick} />
  ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reset all controls' }));
    await expect(args.onClick).not.toHaveBeenCalled();
  }),
};
export const Link: StoryObj<ButtonProps> = {
  render: () => <ButtonLink href="https://aozame-io.github.io/najimu/">Documentation</ButtonLink>,
};

/** Joined into one shape, with one line between two buttons. Screen readers hear the `label` once. */
export const Group: StoryObj<ButtonProps> = {
  render: () => (
    <ButtonGroup label="History">
      <Button>Undo</Button>
      <Button>Redo</Button>
      <Button disabled>Reset</Button>
    </ButtonGroup>
  ),
  play: inEnglish(async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'History' });
    await expect(group.querySelectorAll('button')).toHaveLength(3);
  }),
};

/** Three steps of emphasis, each of them neutral or for what takes something away. */
export const AllKinds: StoryObj<ButtonProps> = { render: () => <Kinds /> };

/** In each size, everything that can stand in one row is as high as the button. */
export const InARow: StoryObj<ButtonProps> = {
  parameters: { place: 'none' },
  render: () => <Heights />,
  play: ({ canvasElement }) => {
    canvasElement.querySelectorAll('[data-row]').forEach((row) => {
      const heights = [...row.children].map((el) => Math.round(el.getBoundingClientRect().height));
      void expect(new Set(heights).size, heights.join(' ')).toBe(1);
    });
  },
};

/**
 * Only the last button, which deletes, is solid red. The one that leads there is red in its words alone.
 */
export const OnAScreen: StoryObj<ButtonProps> = {
  parameters: { place: 'none' },
  render: () => <InUse />,
};

/** For an app that shows much at once: `tokens={{ controlHeight: 28, fontSize: 14, space: 6 }}`. */
export const Close: StoryObj<ButtonProps> = {
  parameters: { place: 'none' },
  render: () => <Dense />,
};
