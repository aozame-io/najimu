/** Whether the address runs a script when it is followed, read as the text that ends up in the page. */
const runs = (address: unknown): boolean =>
  /^[\0-\u0020]*javascript:/iu.test(String(address).replaceAll(/[\t\n\r]/gu, ''));

/**
 * The address of a link that the app gives, without one that runs a script (`javascript:`), also in
 * capitals or with spaces, tabs and line ends in it. As `safeHref` of the components, which is with
 * the frameworks (packages/core/src/safeProps.ts).
 */
export const hrefOf = (address: string): string | undefined =>
  runs(address) ? undefined : address;
