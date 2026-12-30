/** @jsxImportSource #jsx */
import { Badge, Table, TableSection, type TableProps } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * A table to compare things of the same kind. With only one value each, use a list.
 *
 * - Say in `label` what it lists
 * - The cell that names a row is a `<th scope="row">`
 * - Without room, only the table scrolls sideways. On a phone the names of the rows stay in sight
 */
const meta: Meta<TableProps> = {
  title: 'Data/Table',
  id: 'components-table',
  component: Table,
  subcomponents: { TableSection },
  args: { label: 'Files' },
  argTypes: { children: { control: false } },
  render: ({ label }) => (
    <Table label={label}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Changed</th>
          <th scope="col">State</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Button.tsx</th>
          <td>2 minutes ago</td>
          <td>
            <Badge tone="success">Pass</Badge>
          </td>
        </tr>
        <tr>
          <th scope="row">Dialog.tsx</th>
          <td>Yesterday</td>
          <td>
            <Badge tone="danger">Fail</Badge>
          </td>
        </tr>
      </tbody>
    </Table>
  ),
};
export default meta;

export const Default: StoryObj<TableProps> = {};

const TASKS = [
  ['Show the price before the shipping address', 'In review', 'Aoi', 'Today', '3 days'],
  ['Remember the last size that was chosen', 'Waiting', 'Ben', 'Yesterday', '5 days'],
  ['Say why a card was refused', 'Released', 'Chloé', '18 December', '2 days'],
] as const;

/** On a phone the first column keeps a width that can be read, and stays in sight while the rest scrolls. */
export const Narrow: StoryObj<TableProps> = {
  args: { label: 'Tasks' },
  globals: { viewport: { value: 'mobile1' } },
  render: ({ label }) => (
    <Table label={label}>
      <thead>
        <tr>
          {['Task', 'State', 'Owner', 'Changed', 'Took'].map((title) => (
            <th key={title} scope="col">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TASKS.map(([task, ...rest]) => (
          <tr key={task}>
            <th scope="row">{task}</th>
            {rest.map((text) => (
              <td key={text}>{text}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  ),
};

const FIELDS = [
  [
    'Looks',
    false,
    [
      ['tone', 'What it says with its color', 'neutral'],
      ['size', 'How high it is', 'm'],
    ],
  ],
  ['Events', false, [['onClick', 'Told at each press', '—']]],
  ['From the browser', true, [['disabled', 'Cannot be pressed', 'false']]],
] as const;

/** `narrow="stack"` puts the cells of a row below each other where the table has no room. Each `TableSection` names the rows below it. */
export const Stacked: StoryObj<TableProps> = {
  args: { label: 'Props', narrow: 'stack' },
  // As in a panel at the side: what counts is the room of the table, not the window
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '360px' }}>
        <Story />
      </div>
    ),
  ],
  render: ({ label, narrow = 'scroll' }) => (
    <Table label={label} narrow={narrow}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Description</th>
          <th scope="col">Default</th>
        </tr>
      </thead>
      {FIELDS.map(([title, nested, rows]) => (
        <tbody key={title}>
          <TableSection columns={3} nested={nested}>
            {title}
          </TableSection>
          {rows.map(([name, about, first]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td data-label="Description">{about}</td>
              <td data-label="Default">{first}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </Table>
  ),
  play: inEnglish(async ({ canvas }) => {
    // Below each other, and still a table for screen readers
    const [first, second] = canvas.getAllByRole('cell');
    await expect(canvas.getAllByRole('columnheader', { name: 'Description' })).toHaveLength(1);
    await expect(first?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      second?.getBoundingClientRect().top ?? 0,
    );
  }),
};

const STYLES = [
  ['display', 'inline-flex', 'button.css:4'],
  ['gap', '6px', 'button.css:5'],
  ['padding', '0 12px', 'button.css:9'],
  ['font-weight', '600', 'button.css:12'],
  ['border-radius', '8px', 'button.css:14'],
] as const;

/** `compact` is for a panel with little room. On a touch screen the rows stay as high as others. */
export const LowRows: StoryObj<TableProps> = {
  args: { label: 'Styles', compact: true },
  render: ({ label, compact = false }) => (
    <Table label={label} compact={compact}>
      <thead>
        <tr>
          <th scope="col">Property</th>
          <th scope="col">Value</th>
          <th scope="col">From</th>
        </tr>
      </thead>
      <tbody>
        {STYLES.map(([name, value, from]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{value}</td>
            <td>{from}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  play: async ({ canvas }) => {
    const [cell] = canvas.getAllByRole('cell');
    const isTouch = matchMedia('(pointer: coarse)').matches;
    await expect(cell && getComputedStyle(cell).paddingBlock).toBe(isTouch ? '8px' : '4px');
  },
};
