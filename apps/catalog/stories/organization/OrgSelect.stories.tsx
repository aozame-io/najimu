/** @jsxImportSource #jsx */
import {
  orgItems,
  OrgSelect,
  type OrgKind,
  type OrgSelectProps,
} from '@najimu/organization/preact';
import { FormField, MultiSelect, SegmentedControl, Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { ORG } from '../screens/organization/data';
import { inEnglish } from '../shared/language';

/**
 * One person, department or title out of an organization, found by typing.
 *
 * - `kind` says which. People are also found by their department, title and address
 * - The value is an id, and for a title the title itself. With `name` a form sends it
 * - Somebody who left stays chosen, and the field says so, until the user takes another one
 */
const meta: Meta<OrgSelectProps> = {
  title: 'Data/Organizations/OrgSelect',
  id: 'components-orgselect',
  parameters: { place: 420 },
  component: OrgSelect,
  args: { 'aria-label': 'Approver', org: ORG, kind: 'person' },
};
export default meta;
type Story = StoryObj<OrgSelectProps>;

export const Default: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Approver' });
    await userEvent.type(field, 'sales');
    await userEvent.click(await canvas.findByRole('option', { name: /^Chloé Martin/u }));
    await expect(field).toHaveValue('Chloé Martin');
  }),
};
export const Department: Story = {
  args: { 'aria-label': 'Department', kind: 'unit', defaultValue: 'design' },
};
export const JobTitle: Story = {
  args: { 'aria-label': 'Job title', kind: 'title' },
};
/** They are not in the organization any more. */
export const Gone: Story = { args: { defaultValue: 'zoe' } };

const KINDS: { id: OrgKind; title: string }[] = [
  { id: 'person', title: 'Person' },
  { id: 'unit', title: 'Department' },
  { id: 'title', title: 'Job title' },
];
function StepOfFlow() {
  const [kind, setKind] = useState<OrgKind>('person');
  const [approver, setApprover] = useState<string>();
  return (
    <Stack>
      <SegmentedControl
        label="Approved by"
        items={KINDS}
        value={kind}
        onChange={(next) => {
          setKind(next);
          setApprover(undefined);
        }}
      />
      <FormField label="Approver">
        {(control) => (
          <OrgSelect {...control} org={ORG} kind={kind} value={approver} onChange={setApprover} />
        )}
      </FormField>
      <FormField label="Told about it">
        {(control) => <MultiSelect {...control} items={orgItems(ORG, 'person')} />}
      </FormField>
    </Stack>
  );
}
/** The step of a flow: who approves it is a person, a department or a title, and several are told. */
export const Approver: Story = { render: () => <StepOfFlow /> };
