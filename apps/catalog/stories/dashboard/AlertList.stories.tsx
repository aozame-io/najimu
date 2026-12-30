/** @jsxImportSource #jsx */
import { AlertList, type AlertListProps } from '@najimu/dashboard/preact';
import { Button, Empty as Nothing } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * What is wrong with a service, with what needs someone first.
 *
 * - The state is a word and a shape, not only a color
 * - `detail` says the number and its limit, and `actions` are buttons to do something about it
 */
const meta: Meta<AlertListProps> = {
  title: 'Data/Dashboards/AlertList',
  id: 'components-alertlist',
  component: AlertList,
  args: {
    label: 'Alerts of the shop',
    items: [
      {
        id: '1',
        title: 'Search is slow',
        state: 'pending',
        time: '2 minutes',
        detail: '480 ms of 400 ms',
      },
      { id: '2', title: 'Nightly backup is late', state: 'silenced', time: '3 hours' },
      {
        id: '3',
        title: 'Many payments fail',
        state: 'firing',
        time: '12 minutes',
        detail: '6.2% of 5%',
        href: '#payments',
        actions: <Button size="s">Silence</Button>,
      },
      {
        id: '4',
        title: 'The disk of tyo-07 is nearly full',
        state: 'resolved',
        time: '40 minutes',
      },
    ],
  },
};
export default meta;

export const Default: StoryObj<AlertListProps> = {
  play: inEnglish(async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Alerts of the shop' });
    await expect(list.firstElementChild).toHaveTextContent('Many payments fail');
  }),
};

export const Empty: StoryObj<AlertListProps> = {
  args: { items: [], empty: <Nothing>Nothing is wrong</Nothing> },
};
