/** @jsxImportSource preact */
/**
 * Markdown の `<LiveExample show="components-buttons-Save" height="0" />`（apps/site/ui/markdown.ts が書く）。
 * 見本（apps/site/ui/examples.ts）を iframe で読み込み、高さと明暗をページに合わせる。
 */
import type { BlockProps } from '@najimu/docs';
import { useEffect, useRef } from 'preact/hooks';

import { wordsIn } from '../locales';
import { EXAMPLES_DIR } from '../meta';

/** 見本の明暗。選んだものが無ければ、端末の設定 */
function shownTheme(): string {
  const { najimuTheme: chosen } = document.documentElement.dataset;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 読み込んで、`frame` を中身の高さにする。戻り値で片付ける */
function run(frame: HTMLIFrameElement, address: string): () => void {
  const sizes = new ResizeObserver((entries) => {
    const [size] = entries.at(-1)?.borderBoxSize ?? [];
    frame.style.height = `${String(Math.ceil(size?.blockSize ?? 0) + 2)}px`;
  });
  const observe = (): void => {
    const body = frame.contentDocument?.body;
    if (body !== undefined) sizes.observe(body);
  };
  frame.addEventListener('load', observe);
  frame.src = `${address}&theme=${shownTheme()}`;
  // 後から変わったときは、読み直さずに中へ知らせる（apps/site/ui/examples.ts が受け取る）
  const tell = (): void => {
    frame.contentWindow?.postMessage({ najimuTheme: shownTheme() }, location.origin);
  };
  const chosen = new MutationObserver(tell);
  chosen.observe(document.documentElement, { attributeFilter: ['data-najimu-theme'] });
  const device = matchMedia('(prefers-color-scheme: dark)');
  device.addEventListener('change', tell);
  return () => {
    frame.removeEventListener('load', observe);
    sizes.disconnect();
    chosen.disconnect();
    device.removeEventListener('change', tell);
  };
}

export default function LiveExample({ base, language, show = '', height = '0' }: BlockProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const address = `${base}${EXAMPLES_DIR}/?show=${show}&lang=${language}`;
  useEffect(() => (ref.current === null ? undefined : run(ref.current, address)), [address]);
  const name = show.slice(show.lastIndexOf('-') + 1);
  return (
    // oxlint-disable-next-line react/iframe-missing-sandbox -- 自分たちのページ。明暗を中へ知らせるので、同じ生まれのまま
    <iframe
      ref={ref}
      class="najimu-example"
      title={wordsIn(language).ui.example.replace('{name}', name)}
      data-show={show}
      loading="lazy"
      style={{ minHeight: `${String(Math.max(Number(height), 64) + 2)}px` }}
    />
  );
}
