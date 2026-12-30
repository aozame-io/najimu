/** @jsxImportSource #jsx */
import { Treemap, type TreemapProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * The parts of a whole as fields, each as large as its number: the disk by folder, the cost by service.
 *
 * - For dozens of parts of very different size. To compare two that are nearly the same, a `BarList` is better
 * - Those of a `group` are beside each other, in one color
 * - A field that is too small for its words says them on hover. Screen readers read all of them
 */
const meta: Meta<TreemapProps> = {
  title: 'Data/Charts/Treemap',
  id: 'charts-treemap',
  component: Treemap,
  args: {
    label: 'Disk in use',
    format: { style: 'unit', unit: 'gigabyte' },
    items: [
      { label: 'photos', value: 412, group: 'Files' },
      { label: 'films', value: 268, group: 'Files' },
      { label: 'exports', value: 74, group: 'Files' },
      { label: 'sales', value: 230, group: 'Database' },
      { label: 'events', value: 145, group: 'Database' },
      { label: 'users', value: 32, group: 'Database' },
      { label: 'sessions', value: 11, group: 'Database' },
      { label: 'access.log', value: 96, group: 'Logs' },
      { label: 'app.log', value: 41, group: 'Logs' },
      { label: 'audit.log', value: 9, group: 'Logs' },
      { label: 'cron.log', value: 3, group: 'Logs' },
    ],
  },
};
export default meta;

export const Default: StoryObj<TreemapProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(11);
  }),
};

/** Without groups, all have one color. A field with `href` is a link. */
export const Links: StoryObj<TreemapProps> = {
  args: {
    height: 180,
    items: [
      { label: 'photos', value: 412, href: '#photos' },
      { label: 'sales', value: 230, href: '#sales' },
      { label: 'access.log', value: 96, href: '#access' },
      { label: 'exports', value: 74, href: '#exports' },
      { label: 'users', value: 32, href: '#users' },
    ],
  },
};
