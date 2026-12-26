/** @jsxImportSource #jsx */
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from './language';
import { OrganizationApp } from './organization/organizationApp';

/**
 * The screens on which an organization is managed: members and invitations, what each role may do, and the
 * teams. Copy the files of `stories/organization/` and put your requests where `later` is. Your server decides
 * who may do what, and has to check every request again.
 */
const meta: Meta<typeof OrganizationApp> = {
  title: 'Examples/Manage an organization',
  component: OrganizationApp,
};
export default meta;
type Story = StoryObj<typeof OrganizationApp>;

export const People: Story = {};
/** Saved together, with a bar that appears once something is changed. */
export const Roles: Story = { args: { page: 'roles' } };
/** Choose a team in the chart, then say where it goes. */
export const Teams: Story = {
  args: { page: 'teams' },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Finance' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Move to…' }));
    await userEvent.click(await canvas.findByRole('combobox', { name: 'Into which team?' }));
    // The arrow opens the organization, to see the teams in it. It goes where the focus is
    await waitFor(() => expect(canvas.getByRole('treeitem', { name: /^Harbor/u })).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(await canvas.findByRole('treeitem', { name: /^Sales/u }));
    await userEvent.click(canvas.getByRole('button', { name: 'Move' }));
    await expect(await canvas.findByRole('button', { name: 'Teams in Sales: 3' })).toBeVisible();
    // On a small screen the clicks scrolled the tabs half below the bar, where axe finds them too small
    globalThis.scrollTo(0, 0);
  }),
};
