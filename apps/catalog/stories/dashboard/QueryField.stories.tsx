/** @jsxImportSource #jsx */
import { QueryField, type QueryFieldProps } from '@najimu/dashboard/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, userEvent } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { QUERY_KEYS } from '../shared/watchData';

/**
 * A line to ask for logs, traces or numbers with, such as `service:web -level:debug duration:>500`.
 *
 * - While it is typed it suggests the keys, then the values of a key
 * - Enter calls `onSubmit`. What the text means is up to the app: `parseQuery` takes it apart
 */
const meta: Meta<QueryFieldProps> = {
  title: 'Data/Dashboards/QueryField',
  id: 'components-queryfield',
  parameters: { place: 420 },
  component: QueryField,
  args: {
    'aria-label': 'Search the logs',
    placeholder: 'service:web level:error',
    keys: QUERY_KEYS,
    onSubmit: fn(),
  },
};
export default meta;

export const Default: StoryObj<QueryFieldProps> = {
  play: inEnglish(async ({ args, canvas, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Search the logs' });
    await step('the keys, then the values of the one that was chosen', async () => {
      await userEvent.type(field, 'ser');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await expect(field).toHaveValue('service:');
      await userEvent.type(field, 'pay');
      await userEvent.click(canvas.getByRole('option', { name: 'payments' }));
      await expect(field).toHaveValue('service:payments ');
      await expect(field).toHaveFocus();
    });
    await step('Enter asks', async () => {
      await userEvent.keyboard('{Escape}{Enter}');
      await expect(args.onSubmit).toHaveBeenLastCalledWith('service:payments ');
    });
  }),
};

/** A query that the server cannot read. */
export const Invalid: StoryObj<QueryFieldProps> = {
  args: { invalid: true, defaultValue: 'duration:>' },
};
