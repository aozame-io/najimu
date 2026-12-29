/** @jsxImportSource #jsx */
/** The frame of the app of a shop: its pages at the side from top to bottom, and the bar over the content. */
import {
  BagIcon,
  BellIcon,
  CalendarIcon,
  ChartBarIcon,
  HomeIcon,
  LogOutIcon,
  ReceiptIcon,
  SettingsIcon,
  TruckIcon,
  UserIcon,
} from '@najimu/icons';
import {
  AppLayout,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  MenuSeparator,
  NavList,
  type NavEntry,
  Sidebar,
  ToolSeparator,
} from '@najimu/ui/preact';

import type { ReactNode } from '#jsx';

import { FACE } from '../pictures';
import { TITLES, type ShopPage } from './shopPages';

import s from './orders.module.css';

function pagesOf(page: ShopPage): NavEntry[] {
  const entry = (href: ShopPage) => ({ title: TITLES[href], href, current: href === page });
  return [
    { ...entry('/'), icon: <HomeIcon /> },
    {
      id: 'shop',
      title: 'Shop',
      section: true,
      items: [
        { ...entry('/orders'), icon: <ReceiptIcon />, count: 7 },
        {
          id: 'products',
          title: 'Products',
          icon: <BagIcon />,
          items: [entry('/beans'), entry('/tools')],
        },
        { ...entry('/customers'), icon: <UserIcon /> },
      ],
    },
    {
      id: 'numbers',
      title: 'Numbers',
      section: true,
      items: [
        { ...entry('/sales'), icon: <ChartBarIcon /> },
        { ...entry('/calendar'), icon: <CalendarIcon /> },
      ],
    },
  ];
}

function Name() {
  return (
    <span className={s['shop']}>
      <span className={s['sign']}>
        <BagIcon />
      </span>
      Komachi Coffee
    </span>
  );
}

export function ShopFrame({
  page,
  onPage,
  tools,
  children,
}: {
  page: ShopPage;
  onPage: (page: ShopPage) => void;
  /** What this page alone has in the bar, before what every page has. */
  tools?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AppLayout
      title={TITLES[page]}
      defaultNavWidth={270}
      width="full"
      actions={
        <>
          {tools}
          {tools === undefined ? null : <ToolSeparator />}
          <Menu label="Notifications" icon={<BellIcon />} align="end">
            <MenuItem title="One order is late." icon={<ReceiptIcon />} href="/orders" />
            <MenuItem title="Next pickup at 14:00" icon={<TruckIcon />} href="/orders" />
          </Menu>
          <Menu
            label="Your account"
            icon={<Avatar name="Aoi Tanaka" src={FACE} size="s" isNamed />}
            align="end"
          >
            <MenuItem title="Settings" icon={<SettingsIcon />} href="/settings" />
            <MenuSeparator />
            <MenuItem title="Sign out" icon={<LogOutIcon />} onClick={() => onPage('/')} />
          </Menu>
        </>
      }
      nav={
        <Sidebar
          search
          searchKey="/"
          title={<Name />}
          actions={
            <IconButton
              icon={<SettingsIcon />}
              label="Settings"
              onClick={() => onPage('/settings')}
            />
          }
        >
          <NavList label="Pages" collapsible items={pagesOf(page)} />
        </Sidebar>
      }
    >
      {children}
    </AppLayout>
  );
}
