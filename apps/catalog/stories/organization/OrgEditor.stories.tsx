/** @jsxImportSource #jsx */
import {
  OrgEditor,
  type OrgData,
  type OrgEditorProps,
  type OrgMember,
} from '@najimu/organization/preact';
import { MenuItem } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { ORG } from '../screens/organization/data';

/**
 * The departments of an organization with the people in them, to be put in order.
 *
 * - Departments are added, named, moved and deleted. What was in a deleted one moves one level up
 * - People get a department and a title. The editor makes no new people: put that into `unitActions`
 * - The data are two plain lists. `onChange` gets both, and what was changed, to save only that
 */
const meta: Meta<OrgEditorProps> = {
  title: 'Data/Organizations/OrgEditor',
  id: 'components-orgeditor',
  component: OrgEditor,
  args: { label: 'Departments', defaultValue: ORG },
};
export default meta;
type Story = StoryObj<OrgEditorProps>;

export const Default: Story = {
  args: { search: true },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('treeitem', { name: 'Sales' }));
    const sales = await canvas.findByRole('region', { name: 'Sales' });
    await expect(sales).toHaveTextContent('Chloé Martin');
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Chloé Martin' }));
    await userEvent.click(await canvas.findByRole('combobox', { name: 'Title' }));
    await userEvent.click(await canvas.findByRole('option', { name: 'Head of product' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(sales).toHaveTextContent('Head of product'));
    await userEvent.click(canvas.getByRole('button', { name: 'Add department' }));
    // The dialog is open once the field has the focus
    await waitFor(() => expect(canvas.getByRole('textbox', { name: /^Name/u })).toHaveFocus());
    await userEvent.keyboard('Shops{Enter}');
    await expect(await canvas.findByRole('region', { name: 'Shops' })).toBeVisible();
    globalThis.scrollTo(0, 0);
  }),
};
/** The focus goes to the department when a person leaves it, and their row with the button goes away. */
export const Moving: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Aoi Tanaka' }));
    await userEvent.click(await canvas.findByRole('combobox', { name: 'Department' }));
    await waitFor(() =>
      // The other one is in the editor
      expect(canvas.getAllByRole('treeitem', { name: 'Harbor Coffee' }).at(-1)).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(canvas.queryByText('Aoi Tanaka')).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole('region', { name: 'Harbor Coffee' })).toHaveFocus(),
    );
  }),
};

function WithPeople(props: OrgEditorProps) {
  const [org, setOrg] = useState<OrgData>(ORG);
  const change = (next: (members: readonly OrgMember[]) => OrgMember[]): void =>
    setOrg((now) => ({ ...now, members: next(now.members) }));
  return (
    <OrgEditor
      {...props}
      value={org}
      onChange={setOrg}
      // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
      memberActions={({ id }) => (
        <MenuItem
          title="Remove"
          tone="danger"
          onClick={() => change((all) => all.filter((one) => one.id !== id))}
        />
      )}
      // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
      unitActions={(unit) => (
        <MenuItem
          title="New person"
          onClick={() =>
            change((all) => [
              ...all,
              {
                id: `new-${String(all.length)}`,
                name: 'Farid Haddad',
                ...(unit === undefined ? {} : { unit: unit.id }),
              },
            ])
          }
        />
      )}
    />
  );
}
/** `memberActions` and `unitActions` are the places for what the app does itself. */
export const OwnActions: Story = {
  render: ({ label }) => <WithPeople label={label} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByTitle('Actions: Harbor Coffee'));
    await userEvent.click(await canvas.findByRole('menuitem', { name: 'New person' }));
    await expect(await canvas.findByText('Farid Haddad')).toBeVisible();
    await userEvent.click(canvas.getByTitle('Actions: Farid Haddad'));
    // Each person has one: this is the last
    const remove = canvas.getAllByRole('menuitem', { name: 'Remove' }).at(-1);
    if (remove !== undefined) await userEvent.click(remove);
    await waitFor(() => expect(canvas.queryByText('Farid Haddad')).toBeNull());
  }),
};
/** For people who may only look. */
export const ReadOnly: Story = { args: { readOnly: true } };
/** Before the first department. */
export const Empty: Story = { args: { defaultValue: { units: [], members: [] } } };
