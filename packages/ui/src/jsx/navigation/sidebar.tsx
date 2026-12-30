/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useContext, useEffect, useRef, useState, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { inputOf, type FieldEvent, type FieldKeyEvent } from '../forms/input';
import { SearchField } from '../forms/textFields';
import { NavCompactContext, NavFilterContext } from '../lib/context';
import { Kbd } from '../text/kbd';
import { enFilter } from '../words/wordsFilter';
import { SCROLLS, showCurrent } from './navScroll';

import s from './sidebar.module.css';

const useWords = /* @__PURE__ */ wordsOf(enFilter);

export type SidebarProps = {
  /** At the top, where it stays: the name of the app, a logo that links to the first page. */
  title?: ReactNode;
  /** Beside the title: a `Menu` with the settings, a button. */
  actions?: ReactNode;
  /** A field above the pages that leaves only those that fit: in each `NavList` in it, by title and `keywords`. */
  search?: boolean;
  /** What the field is called and says while it is empty: `Find a page`. */
  searchLabel?: string;
  /** A key that brings the focus to the field from anywhere but another field, such as `/`. */
  searchKey?: string;
  /** Gets the words, to show below the `NavList` what the app itself finds. */
  onSearch?: (text: string) => void;
  /** At the bottom, where it stays: the account, the version. */
  footer?: ReactNode;
  /** One `NavList` or more, and what goes with them. This part scrolls. */
  children?: ReactNode;
};

const isTyping = (el: EventTarget | null | undefined): boolean =>
  el instanceof HTMLElement &&
  (el.isContentEditable || el.matches('input, textarea, select, [role="textbox"]'));

/** The field gets the focus for `key`. */
function useSearchKey(key: string | undefined, boxRef: { current: HTMLElement | null }): void {
  useEffect(() => {
    if (key === undefined) return undefined;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== key || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const field = boxRef.current?.querySelector('input');
      if (isTyping(e.composedPath()[0]) || field?.checkVisibility() !== true) return;
      // Not under a dialog, which keeps the focus to itself
      if (document.querySelector('dialog:modal')?.contains(field) === false) return;
      e.preventDefault();
      field.focus();
      field.select();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [key, boxRef]);
}

/** Where the pages were scrolled to before a search, and which one was shown then. */
type Place = { top: number; current: string | null | undefined };

/**
 * The pages of an app with what stays around them: its name on top, a search, the account at the bottom.
 * It is as high as the place it is in, and the pages in it scroll. As the `nav` of an `AppLayout`, or in a
 * layout of your own.
 */
export function Sidebar(props: SidebarProps) {
  const { title, actions, search = false, searchKey, onSearch, footer, children } = props;
  const words = useWords();
  const isFolded = useContext(NavCompactContext);
  const [text, setText] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const placeRef = useRef<Place>(undefined);
  useSearchKey(search ? searchKey : undefined, boxRef);
  const isSearching = text.trim() !== '';
  const label = props.searchLabel ?? words.find;
  useEffect(() => {
    const el = listRef.current;
    if (el === null) return;
    const current = el.querySelector('[aria-current="page"]')?.getAttribute('href');
    if (isSearching) {
      el.scrollTop = 0;
      return;
    }
    const was = placeRef.current;
    placeRef.current = undefined;
    if (was === undefined) return;
    el.scrollTop = was.top;
    if (was.current !== current) showCurrent(el);
  }, [isSearching]);
  const change = (next: string): void => {
    const el = listRef.current;
    // Read before the list gets shorter, which scrolls it by itself
    if (!isSearching && next.trim() !== '' && el !== null) {
      const current = el.querySelector('[aria-current="page"]')?.getAttribute('href');
      placeRef.current = { top: el.scrollTop, current };
    }
    setText(next);
    onSearch?.(next);
  };
  const onKeyDown = (e: FieldKeyEvent): void => {
    if (e.key !== 'ArrowDown') return;
    const first = listRef.current?.querySelector<HTMLElement>('nav a, nav button');
    if (first === null || first === undefined) return;
    e.preventDefault();
    first.focus();
  };
  return (
    <div
      ref={boxRef}
      className={cx(s['sidebar'], isFolded && s['is-folded'])}
      // For the styles of what it is in: an `AppLayout`, a `Drawer`
      data-sidebar={isFolded || title === undefined ? '' : 'titled'}
    >
      {isFolded || (title === undefined && actions === undefined) ? null : (
        <div className={s['sidebar-head']}>
          <div className={s['sidebar-title']}>{title}</div>
          {actions}
        </div>
      )}
      {search && !isFolded ? (
        <div className={s['sidebar-search']}>
          <SearchField
            aria-label={label}
            aria-keyshortcuts={searchKey}
            placeholder={label}
            value={text}
            onInput={(e: FieldEvent) => change(inputOf(e)?.value ?? '')}
            onKeyDown={onKeyDown}
          />
          {searchKey === undefined || text !== '' ? null : (
            <span className={s['sidebar-key']} aria-hidden="true">
              <Kbd>{searchKey}</Kbd>
            </span>
          )}
        </div>
      ) : null}
      <div {...SCROLLS} ref={listRef} className={s['sidebar-body']}>
        <NavFilterContext.Provider value={search && !isFolded ? text : undefined}>
          {children}
        </NavFilterContext.Provider>
      </div>
      {isFolded || footer === undefined ? null : <div className={s['sidebar-foot']}>{footer}</div>}
    </div>
  );
}
