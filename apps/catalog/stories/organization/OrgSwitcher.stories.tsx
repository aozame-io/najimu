/** @jsxImportSource #jsx */
import { PlusIcon } from '@najimu/icons';
import { OrgSwitcher, type OrgSwitcherProps } from '@najimu/organization/preact';
import { MenuItem } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { ORGANIZATIONS } from '../screens/organization/data';
import { inEnglish } from '../shared/language';

/**
 * The organization that is open, as a button that opens the list of the others. Put it at the start of the
 * bar of an `AppLayout`, or above its pages. The keys are those of a `Menu`: arrows, Home, End and letters.
 */
const meta: Meta<OrgSwitcherProps> = {
  title: 'Data/Organizations/OrgSwitcher',
  id: 'components-orgswitcher',
  parameters: { place: 320 },
  component: OrgSwitcher,
  args: { organizations: ORGANIZATIONS, selected: 'harbor' },
};
export default meta;

function Switcher(props: OrgSwitcherProps) {
  const [selected, setSelected] = useState(props.selected);
  return (
    <OrgSwitcher {...props} selected={selected} onSelect={setSelected}>
      <MenuItem title="New organization" icon={<PlusIcon />} />
    </OrgSwitcher>
  );
}

export const Default: StoryObj<OrgSwitcherProps> = {
  render: (args) => <Switcher {...args} />,
  play: inEnglish(async ({ canvasElement, canvas, userEvent }) => {
    const button = canvasElement.querySelector('summary');
    button?.focus();
    await userEvent.keyboard('{ArrowDown}n');
    await expect(canvas.getByRole('menuitemradio', { name: /North Pier/u })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleName(/^North Pier Books.*Switch organization$/u);
  }),
};
