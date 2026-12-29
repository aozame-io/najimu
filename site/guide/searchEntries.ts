/** 検索が読むファイルの中身。出来上がった本文を、見出しごとに分ける。 */
import type { Entry } from '../view/searchIndex';
import { textOfHtml } from './escape';

/** `<h2 id="…">` の前で分ける。props の表や見本のコードも、見出しの下の文として探せる */
export function searchEntries(path: string, title: string, html: string): Entry[] {
  return html.split(/(?=<h[1-6] id=")/u).flatMap((part) => {
    const head = /^<h(?<level>\d) id="(?<id>[^"]+)"[^>]*>(?<text>[\s\S]*?)<\/h\d>/u.exec(part);
    const text = textOfHtml(part.slice(head?.[0].length ?? 0));
    const { level = '1', id = '', text: written = title } = head?.groups ?? {};
    if (level === '1') return head === null && text === '' ? [] : [{ id: path, title, text }];
    return [{ id: `${path}#${id}`, title: textOfHtml(written), page: title, text }];
  });
}
