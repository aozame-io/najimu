/** @jsxImportSource preact */
/** The menus of languages and versions. All of it is links, which work without a script too. */
import { GlobeIcon } from '@najimu/icons/preact';
import { Menu, MenuItem } from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { sourcePath, type Page } from './page';
import { useLanguage, useSite } from './site';

/** The chosen language opens the next time too (firstLanguage.ts). */
function keepLanguage(key: string, code: string): void {
  try {
    localStorage.setItem(key, code);
  } catch {
    // The browser keeps nothing
  }
}

/** The same page in the other languages, at the same heading: its id is the same in all of them. */
export function LanguageMenu({ page }: { page: Page }) {
  const { languages, storage } = useSite().site;
  const { words } = useLanguage(page.code);
  const [hash, setHash] = useState('');
  useEffect(() => {
    const read = (): void => setHash(location.hash);
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, [page.path]);
  if (languages.length < 2) return null;
  const source = sourcePath(page);
  return (
    <Menu label={words.language} icon={<GlobeIcon />} align="end">
      {languages.map(({ code, label }) => (
        <MenuItem
          key={code ?? 'root'}
          title={label}
          href={`${page.base}${code === undefined ? '' : `${code}/`}${source}${hash}`}
          onClick={() => keepLanguage(storage.language, code ?? 'root')}
        />
      ))}
    </Menu>
  );
}

/** `alpha.8` of `v0.2.0-alpha.8`: beside the name there is no room for more. The menu has it whole. */
const short = (label: string): string => label.replace(/^v[\d.]+-/u, '');

/** The version, with a menu of the others. A build that is not of a channel has none. */
export function VersionMenu({ page: { code, channel } }: { page: Page }) {
  const { words } = useLanguage(code);
  const { label, menu, notice } = channel;
  const isAlone = menu.length < 2;
  // A build on one's own computer, or of a project without versions
  if (isAlone && notice === undefined && label === 'main') return null;
  return (
    <span class="g-version" role="group" aria-label={words.version}>
      {isAlone ? (
        short(label)
      ) : (
        <Menu label={short(label)}>
          {menu.map(({ text, link }) => (
            <MenuItem key={link} title={text} href={link} />
          ))}
        </Menu>
      )}
    </span>
  );
}
