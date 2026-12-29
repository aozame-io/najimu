/** 明るい画面と暗い画面。選ぶまでは端末の設定に合わせ、選んだら `<html data-najimu-theme>` に書いて覚えておく。 */
import { useEffect, useState } from 'preact/hooks';

import { THEME_KEY } from './page';

type Theme = 'light' | 'dark';

/** 画面が描かれる前に `<head>` で動かす。文字列にしてページに書くので、外の変数を使わない */
export function applyTheme(root: { dataset: DOMStringMap }, key: string): void {
  try {
    const kept = localStorage.getItem(key);
    if (kept === 'light' || kept === 'dark') root.dataset['najimuTheme'] = kept;
  } catch {
    // 保存を禁じているブラウザ。端末の設定のまま
  }
}

export const themeScript = `(${applyTheme.toString()})(document.documentElement,${JSON.stringify(THEME_KEY)})`;

const darkDevice = (): MediaQueryList => matchMedia('(prefers-color-scheme: dark)');

function shownTheme(): Theme {
  const { najimuTheme: chosen } = document.documentElement.dataset;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return darkDevice().matches ? 'dark' : 'light';
}

/** いまの明暗と、切り替え。サーバーでは分からないので、画面が動き出すまで undefined */
export function useTheme(): [Theme | undefined, () => void] {
  const [theme, setTheme] = useState<Theme>();
  useEffect(() => {
    const read = (): void => setTheme(shownTheme());
    read();
    const device = darkDevice();
    device.addEventListener('change', read);
    return () => device.removeEventListener('change', read);
  }, []);
  const toggle = (): void => {
    const next = shownTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset['najimuTheme'] = next;
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // 保存を禁じているブラウザ。このページのあいだは効く
    }
  };
  return [theme, toggle];
}
