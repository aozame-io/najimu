/** @jsxImportSource #jsx */
import { TimeRangePicker, type TimeRangePickerProps } from '@najimu/dashboard/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, userEvent } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * The span of time that all of a dashboard shows: the last while up to now, or from one time to another.
 *
 * - The arrows go to the span before and after, and the lens makes it twice as long
 * - A last while is a duration of ISO 8601, such as `PT15M`. `timeRangeOf` gives both of its ends
 */
const meta: Meta<TimeRangePickerProps> = {
  title: 'Data/Dashboards/TimeRangePicker',
  id: 'components-timerangepicker',
  parameters: { place: 'center' },
  component: TimeRangePicker,
};
export default meta;

export const Default: StoryObj<TimeRangePickerProps> = {
  play: inEnglish(async ({ canvas, step }) => {
    await step('a press on a last while takes it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Time range: Last 1 hour' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Last 7 days' }));
      const main = canvas.getByRole('button', { name: 'Time range: Last 7 days' });
      await expect(main).toBeVisible();
      await expect(canvas.queryByRole('dialog')).toBeNull();
    });
    await step('the arrow goes to the 7 days before', async () => {
      await expect(canvas.getByRole('button', { name: 'Later' })).toBeDisabled();
      await userEvent.click(canvas.getByRole('button', { name: 'Earlier' }));
      await expect(canvas.getByRole('button', { name: 'Later' })).toBeEnabled();
    });
  }),
};

/** From one time to another. The times are those of a clock on the wall, without a time zone. */
export const Fixed: StoryObj<TimeRangePickerProps> = {
  args: { defaultValue: { from: '2026-12-22T09:00', to: '2026-12-22T10:30' } },
};
