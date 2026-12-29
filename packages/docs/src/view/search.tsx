/** @jsxImportSource preact */
/** The search. The file with the words is read when it first opens. */
import { CommandPalette, type Command } from '@najimu/ui/preact';
import { useEffect, useMemo, useState } from 'preact/hooks';

import type { Search } from '../search';
import type { SearchRow } from '../slots';
import type { Page } from './page';
import { useLanguage, useSite } from './site';
import { useMeaning, useSteady } from './useMeaning';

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
  const hits = useMemo(() => search?.find(text), [search, text]);
  const headings = useMemo(() => hits?.map(({ group, title }) => `${group} > ${title}`), [hits]);
  const { ids, isAbove } = useMeaning(page, text, headings);
  const near = search?.near(ids, words.searchNear) ?? [];
  const hasAbove = isAbove && near.length > 0;
  const ready = useSteady({ text, hasAbove, first: hits?.[0]?.id });

  const go = (path: string) => () =>
    location.assign(new URL(path, new URL(page.base, location.href)));
  const pages = (): Command[] =>
    page.toc.flatMap((section) =>
      section.items.map((item) => ({
        id: item.path,
        title: item.text,
        group: section.text,
        onRun: go(item.path),
      })),
    );
  // The same heading can be among the others too
  const similar = (): Command[] =>
    near.map((one) => Object.assign(one, { id: `near ${one.id}`, onRun: go(one.id) }));
  const found = (): Command[] => [
    ...(isAbove ? similar() : []),
    ...(hits ?? []).map((one) => Object.assign(one, { onRun: go(one.id) })),
    ...(isAbove ? [] : similar()),
    ...more.map(({ href, ...row }, i) =>
      Object.assign(row, { id: `more ${String(i)}`, onRun: go(href) }),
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
