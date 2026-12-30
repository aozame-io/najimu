/** @jsxImportSource #jsx */
import { CopyIcon, EllipsisIcon, FolderIcon, PencilIcon } from '@najimu/icons';
import {
  Card,
  ContextMenu,
  Menu,
  MenuItem,
  MenuSeparator,
  SubMenu,
  type MenuProps,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

import s from '../shared/layout.module.css';

type Args = MenuProps & { onDuplicate: () => void };

/**
 * A button that opens a list of actions. It does the opening, the closing and the keys by itself.
 *
 * - Choosing an item closes it. With `checked` items it stays open, to choose more
 * - Arrow keys, Home, End and first letters move. Escape or a click outside closes
 * - With only an icon, still write the name in `label`
 * - `SubMenu` is an item that opens more items beside it. One level is enough for most
 * - `ContextMenu` opens the same list where the context menu is asked for, such as with a right click
 */
const meta: Meta<Args> = {
  title: 'Components/MenuButton',
  parameters: { place: 'center' },
  component: Menu,
  subcomponents: { MenuItem, MenuSeparator, SubMenu, ContextMenu },
  args: { label: 'Actions', align: 'start', onDuplicate: fn() },
  argTypes: { children: { control: false }, icon: { control: false } },
  render: ({ onDuplicate, ...args }) => (
    <div className={s['menu']}>
      <Menu {...args}>
        <MenuItem title="Duplicate" icon={<CopyIcon />} onClick={onDuplicate} />
        <MenuItem title="Rename" icon={<PencilIcon />} onClick={onDuplicate} />
        <MenuSeparator />
        <MenuItem title="Show details" checked onClick={onDuplicate} />
      </Menu>
    </div>
  ),
};
export default meta;

export const Default: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByText('Actions'));
    const item = canvas.getByRole('menuitem', { name: 'Duplicate' });
    await waitFor(() => expect(item).toBeVisible());
    await userEvent.click(item);
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await waitFor(() => expect(item).not.toBeVisible());
    await expect(canvas.getByText('Actions')).toHaveFocus();
  }),
};
export const Keyboard: StoryObj<Args> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    canvas.getByText('Actions').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('menuitemcheckbox', { name: 'Show details' })).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await userEvent.keyboard('s');
    await expect(canvas.getByRole('menuitemcheckbox', { name: 'Show details' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('menuitem', { name: 'Rename' })).not.toBeVisible();
    await expect(canvas.getByText('Actions')).toHaveFocus();
  }),
};
export const IconOnly: StoryObj<Args> = { args: { icon: <EllipsisIcon /> } };

/** The right arrow goes in, the left one and Escape come back. On a phone the items open below. */
export const Nested: StoryObj<Args> = {
  render: ({ onDuplicate, ...args }) => (
    <div className={s['menu']}>
      <Menu {...args}>
        <MenuItem title="Duplicate" icon={<CopyIcon />} />
        <SubMenu title="Move to" icon={<FolderIcon />}>
          <MenuItem title="Work" onClick={onDuplicate} />
          <MenuItem title="Travel" onClick={onDuplicate} />
        </SubMenu>
        <MenuItem title="Rename" icon={<PencilIcon />} />
      </Menu>
    </div>
  ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const item = (name: string) => canvas.getByRole('menuitem', { name, hidden: true });
    canvas.getByText('Actions').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    await waitFor(() => expect(item('Work')).toHaveFocus());
    await expect(item('Move to')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(item('Move to')).toHaveFocus();
    await expect(item('Work')).not.toBeVisible();
    await userEvent.click(item('Move to'));
    await waitFor(() => expect(item('Travel')).toBeVisible());
    await userEvent.click(item('Travel'));
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await waitFor(() => expect(item('Duplicate')).not.toBeVisible());
    await expect(item('Travel')).not.toBeVisible();
  }),
};

/** Words above the items, and items of which one is on: choosing another closes the menu. */
export const WithHeader: StoryObj<Args> = {
  args: { header: '3 of 4 checks passed. The last run took 12 seconds.' },
  render: ({ onDuplicate, ...args }) => (
    <div className={s['menu']}>
      <Menu {...args}>
        <MenuItem title="Run again" onClick={onDuplicate} />
        <MenuSeparator />
        <MenuItem title="Newest first" checked closesMenu onClick={onDuplicate} />
        <MenuItem title="By name" checked={false} closesMenu onClick={onDuplicate} />
      </Menu>
    </div>
  ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByText('Actions'));
    const item = canvas.getByRole('menuitemcheckbox', { name: 'By name' });
    await waitFor(() => expect(item).toBeVisible());
    await expect(canvas.getByRole('menu')).toHaveAccessibleDescription(/3 of 4 checks passed/u);
    await userEvent.click(item);
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await waitFor(() => expect(item).not.toBeVisible());
  }),
};

/**
 * The same actions on a right click, a long press, Shift+F10 or the menu key. Not everybody looks
 * for them there: keep a `Menu` in sight too.
 */
export const RightClick: StoryObj<Args> = {
  render: ({ onDuplicate }) => (
    <div className={s['menu']}>
      <ContextMenu
        label="Actions for the file"
        menu={
          <>
            <MenuItem title="Duplicate" icon={<CopyIcon />} onClick={onDuplicate} />
            <MenuItem title="Rename" icon={<PencilIcon />} onClick={onDuplicate} />
          </>
        }
      >
        <Card title="report.pdf">Right-click this card.</Card>
      </ContextMenu>
    </div>
  ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    const card = canvas.getByText('Right-click this card.');
    const item = canvas.getByRole('menuitem', { name: 'Duplicate', hidden: true });
    await expect(item).not.toBeVisible();
    const at = card.getBoundingClientRect();
    card.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: at.left + 40,
        clientY: at.top + 4,
      }),
    );
    await waitFor(() => expect(item).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await waitFor(() => expect(item).not.toBeVisible());
  }),
};
