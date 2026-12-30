/** @jsxImportSource #jsx */
import { RefreshButton, type RefreshButtonProps } from '@najimu/dashboard/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, userEvent } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * Fetches the numbers of a dashboard again, for a press or by itself.
 *
 * - While `loading`, nothing more is asked for, so a slow server is not asked twice
 * - A page that nobody sees asks for nothing. Seen again, it refreshes at once if it is time
 */
const meta: Meta<RefreshButtonProps> = {
  title: 'Data/Dashboards/RefreshButton',
  id: 'components-refreshbutton',
  parameters: { place: 'center' },
  component: RefreshButton,
  args: { onRefresh: fn() },
};
export default meta;

export const Default: StoryObj<RefreshButtonProps> = {
  play: inEnglish(async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Refresh' }));
    await expect(args.onRefresh).toHaveBeenCalledTimes(1);
    await userEvent.selectOptions(canvas.getByRole('combobox'), 'PT30S');
    await expect(canvas.getByRole('combobox')).toHaveValue('PT30S');
  }),
};

export const Loading: StoryObj<RefreshButtonProps> = {
  args: { loading: true, defaultValue: 'PT1M' },
};
