/** @jsxImportSource #jsx */
import { BarChart, BarList, DonutChart, LineChart } from '@najimu/charts/preact';
import {
  type DashboardWidget,
  WidgetDashboard,
  type WidgetDashboardProps,
  type WidgetPlace,
} from '@najimu/dashboard/preact';
import { EllipsisIcon } from '@najimu/icons';
import { Button, ColorPicker, Empty, Menu, MenuItem, Stat, Table } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

const DAYS = [
  { day: 'Mon', online: 120, store: 60 },
  { day: 'Tue', online: 98, store: 48 },
  { day: 'Wed', online: 143, store: 55 },
  { day: 'Thu', online: 131, store: 71 },
  { day: 'Fri', online: 170, store: 90 },
  { day: 'Sat', online: 212, store: 140 },
  { day: 'Sun', online: 190, store: 122 },
];
const SERIES = [
  { key: 'online', label: 'Online' },
  { key: 'store', label: 'Store' },
];
const PRODUCTS = [
  { label: 'House blend, 200 g', value: 342 },
  { label: 'Dark roast, 200 g', value: 216 },
  { label: 'Gift box', value: 97 },
  { label: 'Glass dripper for two to four cups', value: 41 },
];

/** What an app says once: every widget it has, what can be set in it, and what it shows. */
const WIDGETS: Readonly<Record<string, DashboardWidget>> = {
  orders: {
    title: 'Orders today',
    description: 'One number and how it changed',
    titleHidden: true,
    width: 14,
    height: 7,
    fields: [{ type: 'switch', key: 'change', label: 'Compare with last week', initial: true }],
    draw: ({ settings, title }) => (
      <Stat
        label={title}
        value="1,204"
        {...(settings['change'] === true && { change: '+8%', trend: 'up', tone: 'success' })}
      />
    ),
  },
  week: {
    title: 'Orders by weekday',
    description: 'Bars or lines',
    width: 29,
    height: 16,
    fields: [
      {
        type: 'select',
        key: 'kind',
        label: 'Kind of chart',
        options: [
          { value: 'bars', label: 'Bars' },
          { value: 'lines', label: 'Lines' },
        ],
      },
    ],
    draw: ({ settings, title }) => {
      const Chart = settings['kind'] === 'lines' ? LineChart : BarChart;
      return (
        <Chart label={title} data={DAYS} x="day" series={SERIES} height="fill" table={false} />
      );
    },
  },
  sources: {
    title: 'Where orders come from',
    description: 'The parts of a whole',
    width: 23,
    height: 13,
    draw: ({ title }) => (
      <DonutChart
        label={title}
        height="fill"
        items={[
          { label: 'Online', value: 802 },
          { label: 'Store', value: 310 },
          { label: 'Phone', value: 92 },
        ]}
      />
    ),
  },
  products: {
    title: 'Products by sales',
    description: 'What there is most of',
    width: 21,
    height: 12,
    fields: [{ type: 'number', key: 'count', label: 'How many', initial: 3, min: 1, max: 4 }],
    draw: ({ settings, title }) => (
      <BarList label={title} height="fill" items={PRODUCTS.slice(0, Number(settings['count']))} />
    ),
  },
  notes: {
    title: 'Notes',
    description: 'A few words of your own',
    width: 17,
    height: 7,
    fields: [
      {
        type: 'text',
        key: 'text',
        label: 'Text',
        initial: 'Two bags of the house blend, to be sent on Friday.',
      },
    ],
    draw: ({ settings }) => <span>{settings['text']}</span>,
  },
};
const FIRST: readonly WidgetPlace[] = [
  { id: 'orders', widget: 'orders', column: 1, row: 1, width: 14, height: 7 },
  { id: 'week', widget: 'week', column: 15, row: 1, width: 32, height: 16 },
  { id: 'products', widget: 'products', column: 15, row: 17, width: 32, height: 11 },
];

/**
 * A dashboard that people make for themselves, from the widgets that the app has. While `editing`:
 *
 * - Drag a card from the list at the side to any place. A press on it adds it too
 * - Drag a widget to move it, and its edges or its corner to resize it. Escape cancels
 * - Press a widget, and what it shows can be changed at the other side
 * - The arrow keys on a widget and on its corner do the same, and Delete removes it
 *
 * The sides of every widget are on the dots of the grid: the wider the dashboard, the more there are.
 * Made smaller, a widget shows less, until it cannot get smaller. Where there is too little room, the
 * widgets follow each other, and come back to their places with the room.
 */
const meta: Meta<WidgetDashboardProps> = {
  title: 'Data/Dashboards/WidgetDashboard',
  id: 'components-widgetdashboard',
  component: WidgetDashboard,
  args: { label: 'My dashboard', widgets: WIDGETS, items: FIRST },
};
export default meta;

function Latest({ label }: { label: string }) {
  return (
    <Table label={label}>
      <tbody>
        {Array.from({ length: 12 }, (_, at) => (
          <tr key={at}>
            <td>#{1204 - at}</td>
            <td>{at % 3 === 0 ? 'Gift box' : 'House blend, 200 g'}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function Mine({ items: first, ...props }: WidgetDashboardProps) {
  const [items, setItems] = useState([...first]);
  return <WidgetDashboard {...props} items={items} onChange={setItems} />;
}

export const Default: StoryObj<WidgetDashboardProps> = {
  args: {
    enlargeable: true,
    actions: ({ id }) => (
      <Menu label={`More: ${id}`} icon={<EllipsisIcon />} align="end">
        <MenuItem title="Copy" />
      </Menu>
    ),
  },
};

export const Editing: StoryObj<WidgetDashboardProps> = {
  args: { editing: true },
  render: (args) => <Mine {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const status = canvas.getByRole('status');
    canvas.getByRole('button', { name: 'Edit Orders today' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(status).toHaveTextContent('Orders today, column 1, row 2'));
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Products by sales' }));
    const side = await canvas.findByRole('complementary', { name: 'Edit widget' });
    await expect(side).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove from the dashboard' }));
    await waitFor(() => expect(status).toHaveTextContent('Products by sales removed'));
    await expect(canvas.queryByRole('complementary', { name: 'Edit widget' })).toBeNull();
  }),
};

/** `cells` makes them larger, for a dashboard with less to adjust. A widget has a least and a most too. */
export const LargerCells: StoryObj<WidgetDashboardProps> = {
  args: {
    editing: true,
    cells: { width: 160, height: 140 },
    widgets: {
      orders: {
        title: 'Orders today',
        titleHidden: true,
        minSize: { width: 1, height: 1 },
        maxSize: { width: 2, height: 1 },
        draw: ({ title }) => <Stat label={title} value="1,204" />,
      },
      products: {
        title: 'Products by sales',
        width: 2,
        height: 2,
        minSize: { width: 2, height: 2 },
        draw: ({ title }) => <BarList label={title} items={PRODUCTS} />,
      },
    },
    items: [
      { id: 'orders', widget: 'orders', column: 1, row: 1 },
      { id: 'products', widget: 'products', column: 2, row: 1 },
    ],
  },
  render: (args) => <Mine {...args} />,
};

/** `editor` puts controls of your own below the `fields`. */
export const OwnEditor: StoryObj<WidgetDashboardProps> = {
  args: {
    editing: true,
    widgets: {
      notes: {
        title: 'Notes',
        width: 17,
        height: 7,
        editor: ({ settings, onChange }) => (
          <ColorPicker
            label="Color"
            value={String(settings['color'] ?? '#5b5bd6')}
            onChange={(color) => onChange({ ...settings, color })}
          />
        ),
        draw: ({ settings }) => (
          <span style={{ color: String(settings['color'] ?? '#5b5bd6') }}>For Friday</span>
        ),
      },
    },
    items: [{ id: 'notes', widget: 'notes', column: 1, row: 1 }],
  },
  render: (args) => <Mine {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Notes' }));
    await expect(await canvas.findByRole('group', { name: 'Color' })).toBeVisible();
  }),
};

/**
 * Where there is no room for what was arranged, the widgets follow each other, and each is as high as what
 * is in it: a table that has other lines every day is not cut off there. `maxSize` holds that back, for a
 * list that is better scrolled. With `grows`, a widget does so in a wide place too, and those below make way.
 */
export const LongLists: StoryObj<WidgetDashboardProps> = {
  args: {
    widgets: {
      ...WIDGETS,
      latest: {
        title: 'Latest orders',
        width: 26,
        height: 11,
        draw: ({ title }) => <Latest label={title} />,
      },
      short: {
        title: 'Log',
        grows: true,
        width: 20,
        height: 11,
        maxSize: { height: 14 },
        draw: ({ title }) => <Latest label={title} />,
      },
    },
    items: [
      { id: 'latest', widget: 'latest', column: 1, row: 1 },
      { id: 'week', widget: 'week', column: 27, row: 1, width: 20, height: 11 },
      { id: 'short', widget: 'short', column: 1, row: 12 },
      { id: 'orders', widget: 'orders', column: 1, row: 23 },
    ],
  },
};

/** `empty` shows when there is no widget. */
export const NoWidgets: StoryObj<WidgetDashboardProps> = {
  args: {
    items: [],
    empty: (
      <Empty title="No widgets yet" actions={<Button>Add</Button>}>
        Add the first one.
      </Empty>
    ),
  },
};
