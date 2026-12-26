/**
 * The addresses in a text from anybody: a file, a message, an answer, the data of a map. Only the kinds
 * that are meant become links. An address that the app itself gives is for `safeHref` (./safeProps.ts).
 */

/** By where it is used. A picture and a page are of the `web`; a file may name a `mail`, a text all of a `link`. */
const ALLOWED = {
  link: new Set(['http', 'https', 'mailto', 'tel']),
  mail: new Set(['http', 'https', 'mailto']),
  web: new Set(['http', 'https']),
} as const;
type Kind = keyof typeof ALLOWED;

/**
 * What a browser drops before it reads an address, in its order: first spaces and controls at the
 * ends, then tabs and line ends anywhere.
 */
const BREAKS = /[\t\n\r]/gu;

/** Counted from both ends: a pattern for the end would start again at each space of a long row of them. */
function withoutEnds(address: string): string {
  let start = 0;
  let end = address.length;
  // oxlint-disable-next-line no-restricted-syntax -- one place moves on
  while (start < end && address.charAt(start) <= ' ') start += 1;
  // oxlint-disable-next-line no-restricted-syntax -- one place moves on
  while (end > start && address.charAt(end - 1) <= ' ') end -= 1;
  return address.slice(start, end);
}

/**
 * The address as the browser will read it, when it is one of the web (`https:`, `http:`), one that this
 * kind allows too, or a path on this site. Anything else, such as `javascript:` or `data:`,
 * is `undefined`, also in capitals or with tabs inside.
 */
export function textAddress(address: string, kind: Kind): string | undefined {
  const read = withoutEnds(address).replaceAll(BREAKS, '');
  const scheme = /^(?<name>[A-Za-z][\d+.A-Za-z-]*):/u.exec(read)?.groups?.['name'];
  if (scheme === undefined) return read;
  return ALLOWED[kind].has(scheme.toLowerCase()) ? read : undefined;
}

/** The same for what comes from outside this site, such as a file: a path there would lead into the app. */
export function wholeAddress(address: string | null | undefined, kind: Kind): string | undefined {
  const read = textAddress(address ?? '', kind);
  return read !== undefined && URL.canParse(read) ? new URL(read).href : undefined;
}

/** For a link that opens a new tab, which gets no hold of this one and is not told where the reader came from. */
export const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' } as const;
