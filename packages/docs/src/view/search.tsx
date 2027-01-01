/** @jsxImportSource preact */
/** The search. The file with the words is read when it first opens. */
import { CommandPalette, type Command } from '@najimu/ui/preact';
import { useEffect, useMemo, useState } from 'preact/hooks';

import { pageOf } from '../meaning/nearest';
import type { Search } from '../search';
import type { SearchRow } from '../slots';
import type { Page } from './page';
import { useLanguage, useSite } from './site';
import { useMeaning } from './useMeaning';
import { useSteady } from './useSteady';

type State = Search | 'failed' | undefined;

/** Reads nothing until it is `open`. */
function useSearch(url: string, open: boolean) {
  const [state, setState] = useState<State>();
  const [tries, setTries] = useState(0);
  const isWanted = open || tries > 0;
  useEffect(() => {
    if (!isWanted) return undefined;
    let isGone = false;
    const load = async (): Promise<void> => {
      let next: State;
      try {
        const { loadSearch } = await import('../search');
        next = await loadSearch(url);
      } catch {
        next = 'failed';
      }
      if (!isGone) setState(() => next);
    };
    void load();
    return () => {
      isGone = true;
    };
  }, [url, isWanted, tries]);
  return {
    search: typeof state === 'object' ? state : undefined,
    failed: state === 'failed',
    load: () => {
      setState(undefined);
      setTries((count) => count + 1);
    },
  };
}

/** So many of the pages with the words help to order those with a similar meaning. */
const WORDED = 10;
const NONE: readonly SearchRow[] = [];
/** Until the reader stops typing for a moment. */
const PAUSE = 200;

/** The rows of `search.more`. The search goes on without them when they fail. */
function useMore({ base, path, code }: Page, text: string): readonly SearchRow[] {
  const { more } = useSite().slots;
  const { key } = useLanguage(code);
  const [found, setFound] = useState<{ text: string; rows: readonly SearchRow[] }>();
  useEffect(() => {
    if (more === undefined || text.trim() === '') return undefined;
    const stop = new AbortController();
    const find = async (): Promise<void> => {
      try {
        const { default: findMore } = await more();
        const rows = await findMore(text, { base, path, language: key, signal: stop.signal });
        if (!stop.signal.aborted) setFound({ text, rows });
      } catch (error) {
        if (!stop.signal.aborted) console.error(error);
      }
    };
    const timer = setTimeout(() => void find(), PAUSE);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [more, text, base, path, key]);
  return found?.text === text ? found.rows : NONE;
}

type Props = { page: Page; open: boolean; onClose: () => void };

export function SearchDialog({ page, open, onClose }: Props) {
  const { words } = useLanguage(page.code);
  const { search, failed, load } = useSearch(page.search, open);
  const [text, setText] = useState('');
  const more = useMore(page, text);
  const isEmpty = text.trim() === '';

  const go = (path: string) => () =>
    location.assign(new URL(path, new URL(page.base, location.href)));
  const { code, guide } = page;
  const { guides } = useSite().site;
  const folder = code === undefined ? '' : `${code}/`;
  const here = guide === undefined ? undefined : `${folder}${guide}/`;
  const hits = useMemo(() => search?.withWords(text, here), [search, text, here]);
  const headings = useMemo(() => hits?.map(({ group, title }) => `${group} > ${title}`), [hits]);
  const worded = useMemo(
    () => [...new Set(hits?.map(({ id }) => pageOf(id)))].slice(0, WORDED),
    [hits],
  );
  const { ids, isAbove, isSlow, isLate } = useMeaning(page, { text, headings, worded, here, open });
  const near = search?.near(ids, words.searchNear) ?? [];
  const hasAbove = isAbove && near.length > 0;
  const ready = useSteady({ text, hasAbove, isSlow, isLate, first: hits?.[0]?.id });

  /** Two guides can have pages with the same title. */
  const inGuide = (path: string, group: string): string => {
    const found = Object.entries(guides).find(([key]) => path.startsWith(`${folder}${key}/`));
    return found === undefined || found[0] === guide ? group : `${group} – ${found[1].name}`;
  };
  const pages = (): Command[] =>
    page.toc.flatMap((section) =>
      section.items.map((item) => ({
        id: item.path,
        title: item.text,
        group: section.text,
        onClick: go(item.path),
      })),
    );
  // The same heading can be among the others too
  const similar = (): Command[] =>
    near.map((one) =>
      Object.assign(one, {
        id: `near ${one.id}`,
        title: inGuide(one.id, one.title),
        onClick: go(one.id),
      }),
    );
  const found = (): Command[] => [
    ...(isAbove ? similar() : []),
    ...(hits ?? []).map(({ group, ...one }) =>
      Object.assign(one, { group: inGuide(one.id, group), onClick: go(one.id) }),
    ),
    ...(isAbove ? [] : similar()),
    ...more.map(({ href, ...row }, i) =>
      Object.assign(row, { id: `more ${String(i)}`, onClick: go(href) }),
    ),
  ];
  return (
    <CommandPalette
      open={open}
      onClose={onClose}
      title={words.search}
      searchLabel={words.searchPlaceholder}
      onSearch={setText}
      loading={text !== '' && search === undefined && !failed}
      error={failed ? words.searchFailed : undefined}
      onRetry={load}
      commands={isEmpty ? pages() : found()}
      ready={ready}
    />
  );
}
