/** @jsxImportSource preact */
/** 全文検索。言葉を集めたファイルは、検索を初めて開いたときに読む。 */
import type { Found, Search } from '@najimu/docs/search';
import { CommandPalette } from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { wordsIn } from '../locales';
import type { Page } from './page';

type State = Search | 'failed' | undefined;

/** 検索。`open` になるまでは読まない */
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
        const { loadSearch } = await import('@najimu/docs/search');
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
    search: typeof state === 'function' ? state : undefined,
    failed: state === 'failed',
    load: () => {
      setState(undefined);
      setTries((count) => count + 1);
    },
  };
}

type Props = { page: Page; open: boolean; onClose: () => void };

export function SearchDialog({ page, open, onClose }: Props) {
  const { frame } = wordsIn(page.code);
  const { search, failed, load } = useSearch(page.search, open);
  const [text, setText] = useState('');

  const go = (path: string) => () => location.assign(page.base + path);
  const all = page.toc.flatMap((section) =>
    section.items.map((item) => ({
      id: item.path,
      title: item.text,
      group: section.text,
      onRun: go(item.path),
    })),
  );
  const found: Found[] = text.trim() === '' || search === undefined ? [] : search(text);
  return (
    <CommandPalette
      open={open}
      onClose={onClose}
      title={frame.search}
      searchLabel={frame.searchPlaceholder}
      onSearch={setText}
      loading={text !== '' && search === undefined && !failed}
      error={failed ? frame.searchFailed : undefined}
      onRetry={load}
      commands={
        text.trim() === '' ? all : found.map((one) => Object.assign(one, { onRun: go(one.id) }))
      }
    />
  );
}
