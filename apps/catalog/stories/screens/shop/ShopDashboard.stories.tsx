/** @jsxImportSource #jsx */
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from '../../shared/language';
import { ShopApp, type ShopAppProps } from './shopDashboard';

/**
 * The app of a small shop, to copy: a dashboard, and the orders of the day. The pages at the side reach
 * from top to bottom, and the bar is over the content alone. The dashboard puts together a period with
 * presets (`DateRangePicker`), numbers with their change (`Stat`), the charts of `@najimu/charts` and
 * widgets that each person arranges (`Dashboard`), without any CSS.
 *
 * - One period on top is for every widget, and each compares it with the period before
 * - "Arrange" turns the editing on. A widget that was removed comes back with "Undo", or out of the menu
 * - Only ids and sizes are kept for a person, so new titles and new widgets need no migration
 */
const meta: Meta<ShopAppProps> = {
  title: 'Examples/Shop overview',
  parameters: { place: 'page' },
  component: ShopApp,
};
export default meta;

export const Default: StoryObj<ShopAppProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const revenue = () =>
      canvas.getByRole('heading', { name: 'Revenue' }).closest('li')?.textContent;
    const first = revenue();
    await userEvent.click(canvas.getByRole('button', { name: 'Open the calendar' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'Last 7 days' }));
    await waitFor(() => expect(revenue()).not.toBe(first));
  }),
};

/** While it is arranged: every widget has a handle, a corner and a way out. */
export const Arranging: StoryObj<ShopAppProps> = {
  args: { editing: true },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Returns' }));
    await waitFor(() => expect(canvas.queryByRole('heading', { name: 'Returns' })).toBeNull());
    await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Returns' })).toBeVisible());
  }),
};

/** Another page of the same app: what has to leave the shop today, in the order in which it is picked up. */
export const Orders: StoryObj<ShopAppProps> = {
  args: { page: '/orders' },
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: /^Hand over/u })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Pack: Kimura Store' }));
    await userEvent.click(canvas.getByRole('button', { name: /^Hand over/u }));
    await expect(canvas.queryByText('Kimura Store')).toBeNull();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('6');
  }),
};
