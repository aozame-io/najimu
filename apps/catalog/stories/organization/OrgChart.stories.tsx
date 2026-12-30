/** @jsxImportSource #jsx */
import { OrgChart, type OrgChartProps } from '@najimu/organization/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { UNITS } from '../screens/organization/data';

/**
 * The teams of an organization: which one is in which, who leads it and how many people it has.
 *
 * - The number below a team opens and closes the teams in it. At first two levels show
 * - Where there is no room beside each other, the teams go below each other by themselves
 * - To move a team, put a `TreeSelect` into a dialog. It is quicker than dragging through a large chart
 */
const meta: Meta<OrgChartProps> = {
  title: 'Data/Organizations/OrgChart',
  id: 'components-orgchart',
  component: OrgChart,
  args: { label: 'Teams', units: UNITS },
};
export default meta;
type Story = StoryObj<OrgChartProps>;

function Chart(props: OrgChartProps) {
  const [selected, setSelected] = useState<string>();
  return <OrgChart {...props} selected={selected} onSelect={setSelected} />;
}

export const Default: Story = {
  render: (args) => <Chart {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: 'Design' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Teams in Product: 2' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Design' }));
    await expect(canvas.getByRole('button', { name: 'Design' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  }),
};
/** Below each other at any width, with all teams open. */
export const Outline: Story = {
  args: { outline: true, defaultExpanded: ['harbor', 'product', 'sales'] },
};
