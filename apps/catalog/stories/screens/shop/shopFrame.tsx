/** @jsxImportSource #jsx */
/** The frame of the app of a shop: its pages at the side from top to bottom, and the bar over the content. */
import {
  BagIcon,
  CalendarIcon,
  ChartBarIcon,
  HomeIcon,
  ReceiptIcon,
  SettingsIcon,
  TruckIcon,
  UserIcon,
} from '@najimu/icons';
import { IconButton, MenuItem, NavList, type NavEntry } from '@najimu/ui/preact';

import type { ReactNode } from '#jsx';

import { AppFrame, AppName } from '../../shared/appFrame';
import { TITLES, type ShopPage } from './shopPages';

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
    <AppFrame
      app={<AppName icon={<BagIcon />}>Komachi Coffee</AppName>}
      title={TITLES[page]}
      tools={tools}
      side={{
        search: true,
        searchKey: '/',
        actions: (
          <IconButton
            icon={<SettingsIcon />}
            label="Settings"
            onClick={() => onPage('/settings')}
          />
        ),
      }}
      news={
        <>
          <MenuItem title="One order is late." icon={<ReceiptIcon />} href="/orders" />
          <MenuItem title="Next pickup at 14:00" icon={<TruckIcon />} href="/orders" />
        </>
      }
      pages={<NavList label="Pages" collapsible items={pagesOf(page)} />}
    >
      {children}
    </AppFrame>
  );
}
