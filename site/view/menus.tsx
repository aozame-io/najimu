/** @jsxImportSource preact */
/** 言語と版の切り替え。どれも本物のリンクで、スクリプトが無くても動く。 */
import { GlobeIcon } from '@najimu/icons';
import { Menu, MenuItem } from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { ENGLISH, LOCALES, wordsIn } from '../locales';
import { LANGUAGE_KEY } from '../meta';
import { sourcePath, type Page } from './page';

/** 選んだ言語を覚えて、次に来たときもその言語で開く（packages/docs/src/firstLanguage.ts） */
function keepLanguage(code: string): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, code);
  } catch {
    // 保存を禁じているブラウザ
  }
}

/** 同じページの、ほかの言語。読んでいる見出しも引き継ぐ（id はどの言語でも同じ） */
export function LanguageMenu({ page }: { page: Page }) {
  const [hash, setHash] = useState('');
  useEffect(() => {
    const read = (): void => setHash(location.hash);
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, [page.path]);
  const source = sourcePath(page);
  const languages = [
    { code: 'root', label: ENGLISH.label, folder: '' },
    ...Object.entries(LOCALES).map(([code, { label }]) => ({ code, label, folder: `${code}/` })),
  ];
  return (
    <Menu label={wordsIn(page.code).frame.language} icon={<GlobeIcon />} align="end">
      {languages.map(({ code, label, folder }) => (
        <MenuItem
          key={code}
          title={label}
          href={`${page.base}${folder}${source}${hash}`}
          onClick={() => keepLanguage(code)}
        />
      ))}
    </Menu>
  );
}

/** npm に出したほかの版と、出す前の main。手元のビルドには無い */
export function VersionMenu({ page: { code, channel } }: { page: Page }) {
  const { label, menu } = channel;
  if (menu.length < 2) return <>{label}</>;
  return (
    <Menu label={`${wordsIn(code).frame.version}: ${label}`} align="end">
      {menu.map(({ text, link }) => (
        <MenuItem key={link} title={text} href={link} />
      ))}
    </Menu>
  );
}
