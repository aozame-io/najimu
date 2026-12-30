/** @jsxImportSource #jsx */
import { ServiceMap, type ServiceMapProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { SERVICE_LINKS, SERVICE_NODES } from '../shared/flowData';
import { inEnglish } from '../shared/language';

/**
 * Which service calls which, from left to right: to see what a slow one holds up.
 *
 * - The places are found by the chart. A line that leads back goes below
 * - The lines of the node at the pointer or the focus stand out
 * - `note` says in words what the color of a `tone` means
 */
const meta: Meta<ServiceMapProps> = {
  title: 'Data/Charts/ServiceMap',
  id: 'charts-servicemap',
  component: ServiceMap,
  args: { label: 'Services of the shop', nodes: SERVICE_NODES, links: SERVICE_LINKS },
};
export default meta;

export const Default: StoryObj<ServiceMapProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')[3]).toHaveTextContent('Calls Bank 1.8 s');
  }),
};

/** With `href`, each node is a link to the page of its service. */
export const Links: StoryObj<ServiceMapProps> = {
  // oxlint-disable-next-line oxc/no-map-spread -- eight of them, once
  args: { nodes: SERVICE_NODES.map((node) => ({ ...node, href: `#${node.key}` })) },
};
