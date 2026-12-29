/** What the search reads: the finished page, cut at its headings. */
import { textOfHtml } from './html';
import type { Entry } from './search';

const CODE = /<pre[\s>][\s\S]*?<\/pre>/gu;

/** The same without the code, which says little about the meaning. It stays below a heading that has nothing else. */
export function proseEntries(path: string, title: string, html: string): Entry[] {
  const prose = new Map(
    searchEntries(path, title, html.replaceAll(CODE, ' ')).map(({ id, text }) => [id, text]),
  );
  return searchEntries(path, title, html).map((entry) => {
    const text = prose.get(entry.id) ?? '';
    return text === '' ? entry : Object.assign(entry, { text });
  });
}

/** Tables and code can be found too, as the text below their heading. The id has to be the first attribute. */
export function searchEntries(path: string, title: string, html: string): Entry[] {
  return html.split(/(?=<h[1-6] id=")/u).flatMap((part) => {
    const head = /^<h(?<level>\d) id="(?<id>[^"]+)"[^>]*>(?<text>[\s\S]*?)<\/h\d>/u.exec(part);
    const text = textOfHtml(part.slice(head?.[0].length ?? 0));
    const { level = '1', id = '', text: written = title } = head?.groups ?? {};
    if (level === '1') return head === null && text === '' ? [] : [{ id: path, title, text }];
    return [{ id: `${path}#${id}`, title: textOfHtml(written), page: title, text }];
  });
}
