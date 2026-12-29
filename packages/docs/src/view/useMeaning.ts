/** The pages with a similar meaning, for the search. The worker (../meaning/worker.ts) starts with the first question. */
import { useEffect, useRef, useState } from 'preact/hooks';

import { FOLDER, type Answer, type Ask } from '../meaning/files';
import { isEnough } from '../meaning/order';
import type { Page } from './page';
import { useLanguage, useSite } from './site';

/** With fewer rows than this, others are a help below them too. */
const FEW = 5;
/** Until the reader stops typing for a moment. */
const PAUSE = 200;
/** So long after the rows have moved, a press may still be for what was there before. */
const GUARD = 400;

/** The setting to load less, or a line that would need minutes. */
function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return connection?.saveData === true || (connection?.effectiveType ?? '').endsWith('2g');
}

export type Near = {
  /** Of the entries, the nearest first. */
  ids: readonly string[];
  isAbove: boolean;
};

type Question = {
  text: string;
  /** Those that the words were found in. Undefined while they are loading. */
  headings: readonly string[] | undefined;
  /** The guide that is open, where a site has several: `ja/pwa/`. */
  here: string | undefined;
};

/**
 * Asks for a sentence, and where the words find little. The last answer stays until the next one is there, so that the rows do not jump with every letter.
 */
export function useMeaning(page: Page, { text, headings, here }: Question): Near {
  const { site, slots } = useSite();
  const { key: language, hasMeaning } = useLanguage(page.code);
  const workerRef = useRef<Worker | undefined>(undefined);
  const countRef = useRef(0);
  const [found, setFound] = useState<readonly string[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = undefined;
    },
    [],
  );

  const typed = text.trim();
  const isBelow = isEnough(typed, (headings ?? []).slice(0, FEW));
  const isWanted =
    hasMeaning &&
    !failed &&
    typed !== '' &&
    headings !== undefined &&
    (!isBelow || headings.length < FEW);
  const { base } = page;
  const { layout } = site.storage;
  const script = isWanted ? slots.meaning : undefined;
  useEffect(() => {
    if (script === undefined || savesData()) {
      // An answer that is still on its way is for something else
      countRef.current += 1;
      setFound([]);
      return undefined;
    }
    const start = (): Worker => {
      const worker = new Worker(new URL(base + script, location.href), { type: 'module' });
      worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
        if (data.type === 'failed') setFailed(true);
        else if (data.id === countRef.current) setFound(data.found);
      });
      worker.addEventListener('error', () => {
        setFailed(true);
      });
      return worker;
    };
    const timer = setTimeout(() => {
      workerRef.current ??= start();
      countRef.current += 1;
      const ask: Ask = {
        id: countRef.current,
        text: typed,
        language,
        here,
        home: new URL(base + FOLDER, location.href).href,
        cache: `${layout}-search`,
      };
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
      workerRef.current.postMessage(ask);
    }, PAUSE);
    return () => {
      clearTimeout(timer);
    };
  }, [script, typed, base, language, here, layout]);
  return { ids: isWanted ? found : [], isAbove: !isBelow };
}

/** Keeps a press from reaching a row. */
function stop(event: MouseEvent): void {
  if (!(event.target instanceof Element) || event.target.closest('[role=option]') === null) return;
  event.preventDefault();
  event.stopPropagation();
}

type Rows = { text: string; hasAbove: boolean; first: string | undefined };

/**
 * The row that stays chosen when others come above it while the text is the same: the one that was `first`. For a moment
 * nothing can be pressed then, as a finger may be on its way to a row that has just moved.
 */
export function useSteady({ text, hasAbove, first }: Rows): string | undefined {
  const [last, setLast] = useState<{ text: string; hasAbove: boolean; kept?: string | undefined }>({
    text,
    hasAbove,
  });
  const moved = last.text === text && hasAbove && !last.hasAbove;
  const isSame = last.text === text && last.hasAbove === hasAbove;
  // While drawing, so that no frame shows another choice
  if (!isSame) setLast({ text, hasAbove, kept: moved ? first : undefined });
  const kept = moved ? first : isSame ? last.kept : undefined;
  useEffect(() => {
    if (kept === undefined) return undefined;
    addEventListener('click', stop, { capture: true });
    const end = (): void => {
      removeEventListener('click', stop, { capture: true });
    };
    const timer = setTimeout(end, GUARD);
    return () => {
      clearTimeout(timer);
      end();
    };
  }, [kept, text]);
  return kept;
}
