/** @jsxImportSource #jsx */
import { MenuAnchor, MenuBody, MenuDetails, MenuItem, MenuSeparator } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

import s from '../shared/layout.module.css';

type Args = { onClick: () => void };

/**
 * A list of actions that a button opens.
 *
 * - Whoever opens it owns the position, and opening and closing (`hidden`, a click outside, Escape)
 * - Items that are on or off get `checked`. The menu stays open, so several can be changed in a row
 * - `href` makes a link of an item, `tone="danger"` is for what takes something away, and `disabled`
 *   for what cannot be done now
 */
const meta: Meta<Args> = {
  title: 'Components/Menu',
  parameters: { place: 320 },
  subcomponents: { MenuAnchor, MenuBody, MenuDetails, MenuItem, MenuSeparator },
  args: { onClick: fn() },
  render: ({ onClick }) => (
    <div className={s['menu']}>
      <MenuBody>
        <MenuItem title="Keyboard shortcuts" keys="⌘ ⇧ ," onClick={onClick} />
        <MenuSeparator />
        <MenuItem title="Show sidebar" checked keys="⌥ S" onClick={onClick} />
        <MenuItem title="Show toolbar" checked={false} keys="⌥ T" onClick={onClick} />
      </MenuBody>
    </div>
  ),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('menuitemcheckbox', { name: /Show sidebar/u })).toBeChecked();
    await userEvent.click(canvas.getByRole('menuitem', { name: /Keyboard/u }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  }),
};

/** `MenuDetails` opens the list from a `<summary>` of your own, with the keys of `Menu`. */
export const OwnButton: StoryObj<Args> = {
  render: ({ onClick }) => (
    <div className={s['menu']}>
      <MenuDetails floats="start">
        <summary aria-haspopup="menu">Dana, Admin</summary>
        <MenuBody aria-label="Account">
          <MenuItem title="Settings" onClick={onClick} />
          <MenuItem title="Sign out" onClick={onClick} />
        </MenuBody>
      </MenuDetails>
    </div>
  ),
  play: inEnglish(async ({ canvas, canvasElement, userEvent, args }) => {
    const summary = canvasElement.querySelector('summary');
    if (summary === null) throw new Error('no menu');
    summary.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Settings' })).toHaveFocus();
    await userEvent.keyboard('s{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(summary).toHaveFocus();
  }),
};

/** A page to go to, something that cannot be done now, and something that takes away. */
export const KindsOfItems: StoryObj<Args> = {
  render: ({ onClick }) => (
    <div className={s['menu']}>
      <MenuBody aria-label="Report.pdf">
        <MenuItem title="Open the folder" href="#folder" />
        <MenuItem title="Paste" disabled onClick={onClick} />
        <MenuSeparator />
        <MenuItem title="Delete…" tone="danger" onClick={onClick} />
      </MenuBody>
    </div>
  ),
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('menuitem', { name: 'Open the folder' })).toHaveAttribute(
      'href',
      '#folder',
    );
    await expect(canvas.getByRole('menuitem', { name: 'Paste' })).toBeDisabled();
  }),
};
