/** The pages of the shop, by their address. Those without a screen here say so. */
export const TITLES = {
  '/': 'Overview',
  '/orders': 'Orders',
  '/beans': 'Coffee beans',
  '/tools': 'Cups and tools',
  '/customers': 'Customers',
  '/sales': 'Sales',
  '/calendar': 'Calendar',
  '/settings': 'Settings',
} as const;
export type ShopPage = keyof typeof TITLES;

export const isShopPage = (href: string): href is ShopPage => Object.hasOwn(TITLES, href);
