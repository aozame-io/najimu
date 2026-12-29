/** 本文（ビルドで作った HTML）に動きを付ける: コードのコピー、動く見本、アイコンの一覧、見た目を選ぶ所。 */
import { hydrate, render, type JSX } from 'preact';

import { wordsIn } from '../locales';
import { EXAMPLES_DIR } from '../meta';
import { ICONS, STAGE, type Page } from './page';

/** 見本の明暗。選んだものが無ければ、端末の設定 */
function themeOf(root: HTMLElement): string {
  const { najimuTheme: chosen } = root.dataset;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 見本の iframe を読み込み、高さと明暗をページに合わせる */
function runExamples(article: HTMLElement, base: string): () => void {
  const root = document.documentElement;
  const frames = [...article.querySelectorAll<HTMLIFrameElement>('iframe[data-show]')];
  const frameOf = new Map<Element, HTMLIFrameElement>();
  const sizes = new ResizeObserver((entries) => {
    entries.forEach(({ target, borderBoxSize: [size] }) => {
      const frame = frameOf.get(target);
      if (frame !== undefined)
        frame.style.height = `${String(Math.ceil(size?.blockSize ?? 0) + 2)}px`;
    });
  });
  const theme = themeOf(root);
  frames.forEach((frame) => {
    frame.addEventListener('load', () => {
      const body = frame.contentDocument?.body;
      if (body === undefined) return;
      frameOf.set(body, frame);
      sizes.observe(body);
    });
    frame.src = `${base}${EXAMPLES_DIR}/?show=${frame.dataset['show'] ?? ''}&theme=${theme}`;
  });
  // 後から変わったときは、読み直さずに中へ知らせる（site/ui/examples.ts が受け取る）
  const tell = (): void => {
    const najimuTheme = themeOf(root);
    frames.forEach(({ contentWindow }) => {
      contentWindow?.postMessage({ najimuTheme }, location.origin);
    });
  };
  const chosen = new MutationObserver(tell);
  chosen.observe(root, { attributeFilter: ['data-najimu-theme'] });
  const device = matchMedia('(prefers-color-scheme: dark)');
  device.addEventListener('change', tell);
  return () => {
    sizes.disconnect();
    chosen.disconnect();
    device.removeEventListener('change', tell);
  };
}

/** 印を出しておく長さ */
const SHOWN = 2000;

async function copy(button: HTMLElement, code: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    return false;
  }
  button.dataset['copied'] = '';
  setTimeout(() => {
    delete button.dataset['copied'];
  }, SHOWN);
  return true;
}

function copyOnClick(article: HTMLElement, page: Page, say: (text: string) => void): () => void {
  const { frame } = wordsIn(page.code);
  const onClick = async ({ target }: Event): Promise<void> => {
    const button =
      target instanceof Element ? target.closest<HTMLElement>('.g-copy button') : undefined;
    const code = button?.closest('.g-code')?.querySelector('pre')?.textContent;
    if (button === undefined || button === null || code === undefined) return;
    say('');
    say((await copy(button, code)) ? frame.copied : frame.refused);
  };
  const listen = (e: Event): void => void onClick(e);
  article.addEventListener('click', listen);
  return () => article.removeEventListener('click', listen);
}

/** 重いので、あるページでだけ読む */
const ISLANDS = {
  [ICONS]: () => import('./iconIsland'),
  [STAGE]: () => import('./stageIsland'),
};

/** ビルドが描いておいた所に、動きを付ける */
async function start(
  box: HTMLElement,
  load: () => Promise<{ draw: (code: string | undefined) => JSX.Element }>,
  { code }: Page,
): Promise<void> {
  const { draw } = await load();
  // 読んでいる間に、ほかのページへ移った
  if (box.isConnected) hydrate(draw(code), box);
}

function startIslands(article: HTMLElement, page: Page): () => void {
  const boxes = Object.entries(ISLANDS).flatMap(([id, load]) => {
    const box = article.querySelector<HTMLElement>(`#${id}`);
    return box === null ? [] : [{ box, load }];
  });
  boxes.forEach(({ box, load }) => void start(box, load, page));
  return () => {
    boxes.forEach(({ box }) => {
      render(null, box);
    });
  };
}

/** 戻り値で片付ける */
export function liven(article: HTMLElement, page: Page, say: (text: string) => void): () => void {
  const ends = [
    runExamples(article, page.base),
    copyOnClick(article, page, say),
    startIslands(article, page),
  ];
  return () => {
    ends.forEach((end) => {
      end();
    });
  };
}
