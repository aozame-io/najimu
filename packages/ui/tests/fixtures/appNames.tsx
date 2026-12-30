/** @jsxImportSource #jsx */
/** Layouts with the pages in each way they can be. `appNames.test.ts` looks where the name of the app is. */
import { AppLayout, NavList, Sidebar, type AppLayoutProps } from '../../src/jsx/index';

const PAGES = [{ href: '#orders', title: 'Orders', icon: <svg viewBox="0 0 24 24" /> }];
const nav = <NavList label="Pages" items={PAGES} />;
const LAYOUTS: Record<string, AppLayoutProps> = {
  list: { nav },
  sidebar: { nav: <Sidebar>{nav}</Sidebar> },
  titled: { nav: <Sidebar title="Office">{nav}</Sidebar> },
  rail: { nav, navCollapsible: 'rail', defaultNavOpen: false },
  closed: { nav, navCollapsible: true, defaultNavOpen: false },
  none: {},
  tabs: { nav, tabs: 'Tabs' },
};

export function createPage() {
  return function Page() {
    return (
      <>
        {Object.entries(LAYOUTS).map(([name, props]) => (
          <section key={name} id={name}>
            <AppLayout {...props} title="Shop">
              Content
            </AppLayout>
          </section>
        ))}
      </>
    );
  };
}
