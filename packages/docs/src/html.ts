/** Text for inside HTML, also for the value of an attribute in double quotes. */
export const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/** Only what a person reads. */
export const textOfHtml = (html: string): string =>
  html
    .replaceAll(/<[^>]*>/gu, ' ')
    .replaceAll(/&(?:#(?<code>\d+)|(?<name>\w+));/gu, (written, code?: string, name?: string) =>
      code === undefined ? (NAMED[name ?? ''] ?? written) : String.fromCodePoint(Number(code)),
    )
    .replaceAll(/\s+/gu, ' ')
    .trim();
