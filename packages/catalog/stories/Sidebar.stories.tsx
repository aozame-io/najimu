/** @jsxImportSource #jsx */
import {
  BagIcon,
  HomeIcon,
  CircleXIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  ReceiptIcon,
  SettingsIcon,
  UserIcon,
} from '@najimu/icons';
import {
  AppLayout,
  Badge,
  Heading,
  IconButton,
  Menu,
  MenuItem,
  NavList,
  Sidebar,
  Stack,
  type NavEntry,
  type SidebarProps,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { inEnglish } from './language';

const rowMenu = (
  <Menu label="More" icon={<EllipsisIcon />} align="end">
    <MenuItem title="Rename" />
    <MenuItem title="Copy the link" />
  </Menu>
);
const items: NavEntry[] = [
  { title: 'Overview', href: '#overview', icon: <HomeIcon /> },
  {
    section: true,
    id: 'shop',
    title: 'Shop',
    items: [
      { title: 'Orders', href: '#orders', icon: <ReceiptIcon />, count: 3, current: true },
      {
        title: 'Products',
        href: '#products',
        icon: <BagIcon />,
        items: [
          { title: 'Coffee', href: '#coffee', actions: rowMenu },
          { title: 'Cups and everything else for the table', href: '#cups', actions: rowMenu },
        ],
      },
      { title: 'Customers', href: '#customers', icon: <UserIcon />, keywords: 'people' },
    ],
  },
  {
    section: true,
    id: 'office',
    title: 'Office',
    items: [
      {
        id: 'reports',
        title: 'Reports',
        icon: <FolderIcon />,
        items: [
          { title: 'Sales', href: '#sales', icon: <FileTextIcon />, mark: <Badge>New</Badge> },
          {
            title: 'Taxes',
            href: '#taxes',
            icon: <FileTextIcon />,
            mark: <CircleXIcon />,
          },
        ],
      },
      { title: 'Settings', href: '#settings', icon: <SettingsIcon /> },
    ],
  },
];

/**
 * The pages of an app with what stays around them: the name on top, a search, the account at the bottom.
 * Only the pages scroll.
 *
 * - Put `NavList` in it, and it in `nav` of an `AppLayout`. In a layout of your own it is as high as the
 *   place it is in
 * - `search` leaves only the pages that fit, by their titles, `keywords` and the names they are under.
 *   Emptied, the list is where it was. `searchKey` is a key that leads to the field
 * - With `collapsible` on the `NavList`, sections and folders open and close. The arrow keys go up and
 *   down, and to the side they open and close
 * - The way to the page that is shown opens by itself, and the list scrolls to it
 * - Folded to icons (`navCollapsible="rail"`), only the pages are left
 */
const meta: Meta<SidebarProps> = {
  title: 'Components/Sidebar',
  component: Sidebar,
  subcomponents: { NavList },
  args: {
    title: 'Coffee shop',
    actions: <IconButton icon={<SettingsIcon />} label="Preferences" />,
    search: true,
    searchLabel: 'Find a page',
    searchKey: '/',
    footer: 'Signed in as Mia',
    children: <NavList label="Pages" items={items} collapsible />,
  },
  argTypes: {
    title: { control: 'text' },
    footer: { control: 'text' },
    actions: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <div style={{ width: '260px', height: '460px', border: '1px solid var(--najimu-border)' }}>
      <Sidebar {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<SidebarProps>;

export const Default: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const orders = canvas.getByRole('link', { name: /^Orders/u });
    await expect(orders).toHaveAttribute('aria-current', 'page');
    await expect(canvas.queryByRole('link', { name: 'Coffee' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Products', expanded: false }));
    await expect(canvas.getByRole('link', { name: 'Coffee' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Shop', expanded: true }));
    await expect(canvas.queryByRole('link', { name: 'Coffee' })).toBeNull();
  }),
};

/** The arrows go through the rows. To the side they open and close, and go in and out. */
export const Keys: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    canvas.getByRole('link', { name: 'Overview' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: 'Shop' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}');
    await expect(canvas.getByRole('link', { name: 'Coffee' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('link', { name: 'Products' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.queryByRole('link', { name: 'Coffee' })).toBeNull();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('link', { name: 'Settings' })).toHaveFocus();
  }),
};

/** What is found shows with the folders it is in, open or not. */
export const Searching: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Find a page' });
    await userEvent.type(field, 'reports ta');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Taxes' })).toBeVisible());
    await expect(canvas.queryByRole('link', { name: 'Sales' })).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent('1 result');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(canvas.getByRole('link', { name: 'Taxes' })).toHaveFocus();
  }),
};

/** Nothing fits the words. Escape empties the field. */
export const NothingFound: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Find a page' });
    await userEvent.type(field, 'tea');
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent('No results');
  }),
};

/**
 * In an `AppLayout` it takes the whole side. The edge changes the width, and dragged to the edge of the
 * window it puts the pages away. From there it brings them back. On a computer they stay at the side
 * however narrow the window is, with `navNarrow="side"`.
 */
export const InAnApp: Story = {
  parameters: { place: 'page' },
  render: (args) => (
    <AppLayout
      title="Orders"
      nav={<Sidebar {...args} />}
      remember="najimu-story-shop"
      navResizable
      defaultNavWidth={280}
      navNarrow="side"
    >
      <Stack>
        <Heading level={1}>Orders</Heading>
        <p>Nothing to send today.</p>
      </Stack>
    </AppLayout>
  ),
};

/** The edge with the keys: the arrows change the width, Home puts the pages away, and an arrow brings them back. */
export const EdgeWithKeys: Story = {
  parameters: { place: 'page' },
  render: (args) => (
    <AppLayout title="Orders" nav={<Sidebar {...args} />} navResizable>
      <Heading level={1}>Orders</Heading>
    </AppLayout>
  ),
  play: inEnglish(async ({ canvas, userEvent }) => {
    const edge = canvas.queryByRole('separator', { name: 'Resize Menu' });
    if (edge === null) return;
    edge.focus();
    await userEvent.keyboard('{Home}');
    await expect(edge).toHaveAttribute('aria-valuenow', '0');
    await expect(canvas.queryByRole('navigation', { name: 'Pages' })).toBeNull();
    await expect(edge).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('navigation', { name: 'Pages' })).toBeVisible();
  }),
};
