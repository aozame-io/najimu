/** Light or dark: that of the device until one is chosen, which `<html data-najimu-theme>` then has. */
import { useEffect, useState } from 'preact/hooks';

import { useSite } from './site';

type Theme = 'light' | 'dark';

/** For the `<head>`, before anything is drawn. It goes into the page as text, so it can use nothing from outside. */
export function applyTheme(root: { dataset: DOMStringMap }, key: string): void {
  try {
    const kept = localStorage.getItem(key);
    if (kept === 'light' || kept === 'dark') root.dataset['najimuTheme'] = kept;
  } catch {
    // The browser keeps nothing: that of the device
  }
}

export const themeScript = (key: string): string =>
  `(${applyTheme.toString()})(document.documentElement,${JSON.stringify(key)})`;

const darkDevice = (): MediaQueryList => matchMedia('(prefers-color-scheme: dark)');

function shownTheme(): Theme {
  const { najimuTheme: chosen } = document.documentElement.dataset;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return darkDevice().matches ? 'dark' : 'light';
}

/** The theme and what changes it. Undefined until the page runs: the build cannot know it. */
export function useTheme(): [Theme | undefined, () => void] {
  const { theme: key } = useSite().site.storage;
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
      localStorage.setItem(key, next);
    } catch {
      // The browser keeps nothing: it lasts as long as this page
    }
  };
  return [theme, toggle];
}
