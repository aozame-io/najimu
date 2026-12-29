/** 文字を HTML の中に置ける形にする。属性の値（`"…"`）の中でも使える */
export const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/** HTML から、読む文字だけを取り出す */
export const textOfHtml = (html: string): string =>
  html
    .replaceAll(/<[^>]*>/gu, ' ')
    .replaceAll(/&(?:#(?<code>\d+)|(?<name>\w+));/gu, (written, code?: string, name?: string) =>
      code === undefined ? (NAMED[name ?? ''] ?? written) : String.fromCodePoint(Number(code)),
    )
    .replaceAll(/\s+/gu, ' ')
    .trim();
