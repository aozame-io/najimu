/** @jsxImportSource #jsx */
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from './language';
import { OrganizationApp } from './organization/organizationApp';

/**
 * The screens on which an organization is managed: members and invitations, what each role may do, and the
 * teams. Copy the files of `stories/organization/` and put your requests where `later` is. Your server decides
 * who may do what, and has to check every request again.
 */
const meta: Meta<typeof OrganizationApp> = {
  title: 'Examples/Manage an organization',
  parameters: { place: 'page' },
  component: OrganizationApp,
};
export default meta;
type Story = StoryObj<typeof OrganizationApp>;

export const People: Story = {};
/** Saved together, with a bar that appears once something is changed. */
export const Roles: Story = { args: { page: 'roles' } };
/** The departments with their people, to be put in order. The chart below shows the same. */
export const Teams: Story = {
  args: { page: 'teams' },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Find a person' }), 'dai');
    await userEvent.click(await canvas.findByRole('option', { name: /^Dai Nguyen/u }));
    await expect(await canvas.findByRole('region', { name: 'Design' })).toBeVisible();
    await userEvent.click(canvas.getByTitle('Actions: Design'));
    await userEvent.click(await canvas.findByRole('menuitem', { name: 'Delete department' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'Delete' }));
    await expect(await canvas.findByRole('button', { name: 'Teams in Product: 1' })).toBeVisible();
    // On a small screen the clicks scrolled the tabs half below the bar, where axe finds them too small
    globalThis.scrollTo(0, 0);
  }),
};
