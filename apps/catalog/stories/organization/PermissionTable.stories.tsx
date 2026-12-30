/** @jsxImportSource #jsx */
import { PermissionTable, type PermissionTableProps } from '@najimu/organization/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { ALLOWED, PERMISSIONS, ROLES } from '../screens/organization/data';
import { inEnglish } from '../shared/language';

/**
 * What each role may do: a row for each permission and a column for each role.
 *
 * - `needs` ties permissions together. Turning on Edit turns on View, and turning off View turns off Edit
 * - A role that is `fixed` cannot be changed, such as an owner who may do everything
 * - It shows and asks. Your server has to check every request again, whatever the page says
 */
const meta: Meta<PermissionTableProps> = {
  title: 'Data/Organizations/PermissionTable',
  id: 'components-permissiontable',
  component: PermissionTable,
  args: { label: 'Permissions', permissions: PERMISSIONS, roles: ROLES, defaultValue: ALLOWED },
};
export default meta;
type Story = StoryObj<PermissionTableProps>;

export const Default: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const box = (name: string) => canvas.getByRole('checkbox', { name });
    await userEvent.click(box('View projects: Member'));
    await expect(box('Edit projects: Member')).not.toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('Also off: Edit projects');
    await userEvent.click(box('Delete projects: Member'));
    await expect(box('View projects: Member')).toBeChecked();
    await expect(box('View projects: Owner')).toBeDisabled();
  }),
};
/** Signs in place of the checkboxes, for people who may look but not change it. */
export const ReadOnly: Story = { args: { readOnly: true } };
