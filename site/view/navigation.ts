/**
 * 同じ言語のページへは、枠を残して中身だけを入れ替える。横のメニューの位置や、開いた見出しがそのまま残る。
 *
 * ブラウザーの Navigation API に任せるので、履歴、戻ったときの位置、フォーカス、押し直したときの中止は
 * ブラウザーがする。使えないブラウザーと、うまくいかなかったときは、ふつうにページを開く。
 */
import { ARTICLE, DATA, type Page } from './page';

export type Shown = { page: Page; html: string };

/** ページの HTML から、値と本文を読む */
export function readPage(from: Document): Shown {
  const data = from.querySelector(`#${DATA}`)?.textContent;
  const article = from.querySelector(`#${ARTICLE}`);
  if (data === undefined || article === null) throw new Error('not a page of the guide');
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 同じビルドが書いた値
  return { page: JSON.parse(data) as Page, html: article.innerHTML };
}

/** 画面のスクリプト。公開し直されて新しくなっていたら、中身だけ入れ替えても動きが合わない */
const scriptOf = (from: Document): string | null | undefined =>
  from.querySelector('script[type="module"]')?.getAttribute('src');

/** 枠を残して開けるページか。目次にあるページと、いまのページ */
export function isNear({ base, path, toc, isHome }: Page, url: URL): boolean {
  if (url.origin !== location.origin || !url.pathname.startsWith(base)) return false;
  // トップページの枠は、ほかと違う
  if (isHome || url.search !== '') return false;
  const to = url.pathname.slice(base.length);
  return to === path || toc.some(({ items }) => items.some((item) => item.path === to));
}

const hrefs = (page: Document): string[] =>
  Array.from(
    page.querySelectorAll('link[rel="stylesheet"]'),
    (link) => link.getAttribute('href') ?? '',
  );

/** 次のページだけが使う CSS（部品の一覧の絵など）を足す。前のページの分は、残っていても害が無い */
async function addStyles(from: Document): Promise<void> {
  const known = new Set(hrefs(document));
  await Promise.all(
    hrefs(from)
      .filter((href) => !known.has(href))
      .map(
        (href) =>
          new Promise((resolve) => {
            const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
            // 読めなくても、文は読める
            link.addEventListener('load', resolve);
            link.addEventListener('error', resolve);
            document.head.append(link);
          }),
      ),
  );
}

/** `show` は、描き終わってから返す（そのあと、ブラウザーが位置とフォーカスを合わせる） */
export function followLinks(current: () => Page, show: (next: Shown) => Promise<void>): void {
  if (!('navigation' in globalThis)) return;
  navigation.addEventListener('navigate', (e) => {
    const url = new URL(e.destination.url);
    const isPage = e.canIntercept && !e.hashChange && e.downloadRequest === null;
    if (!isPage || e.formData !== null || e.navigationType === 'reload') return;
    if (!isNear(current(), url)) return;
    e.intercept({
      async handler() {
        try {
          const response = await fetch(url, { signal: e.signal });
          if (!response.ok) throw new Error(String(response.status));
          const next = new DOMParser().parseFromString(await response.text(), 'text/html');
          if (scriptOf(next) !== scriptOf(document)) throw new Error('published again');
          const shown = readPage(next);
          await addStyles(next);
          document.title = next.title;
          await show(shown);
        } catch (error) {
          if (e.signal.aborted) throw error;
          location.reload();
        }
      },
    });
  });
}
