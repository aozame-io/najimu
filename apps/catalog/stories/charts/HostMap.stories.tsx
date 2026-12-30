/** @jsxImportSource #jsx */
import { HostMap, type HostMapProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { LEVELS, REGIONS } from '../shared/monitorData';

/**
 * Many equal things at once, a small field for each: the hosts of a data center by how busy they are.
 *
 * - It is for finding the few that are not as the others. The name and the number show at the pointer
 * - A dashed field is one of which nothing is heard
 * - With `href`, a field is a link to the page of its host, and the focus shows its number too
 */
const meta: Meta<HostMapProps> = {
  title: 'Data/Charts/HostMap',
  id: 'charts-hostmap',
  component: HostMap,
  args: {
    label: 'Processor in use by host',
    groups: REGIONS,
    levels: LEVELS,
    format: { style: 'percent' },
  },
};
export default meta;

export const Default: StoryObj<HostMapProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(99);
  }),
};

/** Without levels, the colors go from light to strong in five steps. The fields are links here. */
export const Steps: StoryObj<HostMapProps> = {
  args: {
    levels: [],
    color: 7,
    groups: REGIONS.map(({ label, items }) => ({
      label,
      items: items.map(({ label: name, value }) => ({ label: name, value, href: `#${name}` })),
    })),
  },
};
