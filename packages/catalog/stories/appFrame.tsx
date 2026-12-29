/** @jsxImportSource #jsx */
/** The frame that the samples share: the pages at the side from top to bottom, and the bar over the content. */
import { BellIcon, LogOutIcon, SettingsIcon } from '@najimu/icons';
import {
  AppLayout,
  Avatar,
  Menu,
  MenuItem,
  MenuSeparator,
  Sidebar,
  ToolSeparator,
  type AppLayoutProps,
  type SidebarProps,
} from '@najimu/ui/preact';

import type { ReactNode } from '#jsx';

import { FACE } from './pictures';

import s from './appFrame.module.css';

/** The name of an app with its sign, at the top of the pages. */
export function AppName({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className={s['name']}>
      {icon}
      {children}
    </span>
  );
}

export type AppFrameProps = Omit<AppLayoutProps, 'nav' | 'actions'> & {
  /** The name of the app, or what chooses between several. `title` is that of the page, in the bar. */
  app: ReactNode;
  /** The pages: a `NavList`. */
  pages: ReactNode;
  side?: Pick<SidebarProps, 'actions' | 'footer' | 'search' | 'searchKey'>;
  /** What this page alone has in the bar, before what every page has. */
  tools?: ReactNode;
  /** What the bell has to say: `MenuItem`s. */
  news: ReactNode;
  /** Where the settings are. */
  settings?: string;
};

export function AppFrame({
  app,
  pages,
  side,
  tools,
  news,
  settings = '/settings',
  ...layout
}: AppFrameProps) {
  return (
    <AppLayout
      defaultNavWidth={270}
      width="full"
      {...layout}
      actions={
        <>
          {tools}
          {tools === undefined ? null : <ToolSeparator />}
          <Menu label="Notifications" icon={<BellIcon />} align="end">
            {news}
          </Menu>
          <Menu
            label="Your account"
            icon={<Avatar name="Aoi Tanaka" src={FACE} size="s" isNamed />}
            align="end"
          >
            <MenuItem title="Settings" icon={<SettingsIcon />} href={settings} />
            <MenuSeparator />
            <MenuItem title="Sign out" icon={<LogOutIcon />} />
          </Menu>
        </>
      }
      nav={
        <Sidebar {...side} title={app}>
          {pages}
        </Sidebar>
      }
    />
  );
}
