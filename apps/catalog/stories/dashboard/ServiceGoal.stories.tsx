/** @jsxImportSource #jsx */
import { ServiceGoal, type ServiceGoalProps } from '@najimu/dashboard/preact';
import { Card, Grid } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * How well a service keeps to its goal (an SLO), and how much of its error budget is left: what may still
 * go wrong until the goal is missed.
 *
 * - With a goal of 99.9%, 0.1% may go wrong. At 99.95%, half of that is used
 * - The number is never rounded up: 99.89% does not look like a goal of 99.9% that was kept
 */
const meta: Meta<ServiceGoalProps> = {
  title: 'Data/Dashboards/ServiceGoal',
  id: 'components-servicegoal',
  component: ServiceGoal,
  args: { label: 'Payments go through', target: 0.999, actual: 0.9995, period: '30 days' },
};
export default meta;

export const Default: StoryObj<ServiceGoalProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('meter')).toHaveAttribute(
      'aria-valuetext',
      '50% of the error budget left',
    );
  }),
};

/** Enough left, little left, and none. */
export const Several: StoryObj<ServiceGoalProps> = {
  render: () => (
    <Grid>
      <Card>
        <ServiceGoal label="Pages open" target={0.995} actual={0.9988} period="30 days" />
      </Card>
      <Card>
        <ServiceGoal label="Search answers" target={0.99} actual={0.9912} period="7 days" />
      </Card>
      <Card>
        <ServiceGoal label="Payments go through" target={0.999} actual={0.99874} period="30 days" />
      </Card>
    </Grid>
  ),
};
