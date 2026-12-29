/** The pages with a similar meaning, for the search. The worker (../meaning/worker.ts) starts with the first question. */
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';

import { FOLDER, type Answer, type Ask } from '../meaning/files';
import { isEnough, isTypedOn } from '../meaning/order';
import type { Page } from './page';
import { useLanguage, useSite } from './site';

/** With fewer rows than this, others are a help below them too. */
const FEW = 5;
/** Until the reader stops typing for a moment. */
const PAUSE = 200;
/** Nobody has read a row and pressed Enter for it so soon after the last letter. */
const QUICK = 500;
/** So long after the rows have moved, a press may still be for what was there before. */
const GUARD = 400;

/** The setting to load less, or a line that would need minutes. */
function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return connection?.saveData === true || (connection?.effectiveType ?? '').endsWith('2g');
}

/** Whether the model is here from another time. It then takes a moment to start, and hardly loads anything. */
async function isKept(cache: string): Promise<boolean> {
  try {
    return await caches.has(cache);
  } catch {
    return false;
  }
}

type Listeners = { onAnswer: (answer: Answer) => void; onError: () => void };

function startWorker(address: URL, { onAnswer, onError }: Listeners): Worker {
  const worker = new Worker(address, { type: 'module' });
  worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
    onAnswer(data);
  });
  worker.addEventListener('error', onError);
  return worker;
}

export type Near = {
  /** Of the entries, the nearest first. */
  ids: readonly string[];
  isAbove: boolean;
  /** Whether the reader may have begun to read the other rows before these were there. */
  isLate: boolean;
};

type Question = {
  text: string;
  /** Those that the words were found in. Undefined while they are loading. */
  headings: readonly string[] | undefined;
  /** The guide that is open, where a site has several: `ja/pwa/`. */
  here: string | undefined;
  /** Whether the search is open. */
  open: boolean;
};

type Found = { ids: readonly string[]; text: string; isLate: boolean };
const NOTHING: Found = { ids: [], text: '', isLate: false };

/**
 * Asks for a sentence, and where the words find little. While more is typed the last answer stays until the next one is
 * there, so that the rows do not jump with every letter.
 */
export function useMeaning(page: Page, { text, headings, here, open }: Question): Near {
  const { site, slots } = useSite();
  const { key: language, hasMeaning } = useLanguage(page.code);
  const workerRef = useRef<Worker | undefined>(undefined);
  /** The last question, and since when the reader has seen what the words found for it. */
  const askedRef = useRef({ id: 0, text: '', since: 0 });
  const [found, setFound] = useState(NOTHING);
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
    typed !== '' && headings !== undefined && (!isBelow || headings.length < FEW) && !failed;
  const { base } = page;
  const cache = `${site.storage.layout}-search`;
  const script = hasMeaning ? slots.meaning : undefined;

  const send = useCallback(
    (question: string): void => {
      if (script === undefined) return;
      workerRef.current ??= startWorker(new URL(base + script, location.href), {
        onAnswer: (answer) => {
          const { id, text: asked, since } = askedRef.current;
          if (answer.type === 'failed') setFailed(true);
          else if (answer.id === id)
            setFound({ ids: answer.found, text: asked, isLate: performance.now() - since > QUICK });
        },
        onError: () => {
          setFailed(true);
        },
      });
      const ask: Ask = {
        id: askedRef.current.id,
        text: question,
        language,
        here,
        home: new URL(base + FOLDER, location.href).href,
        cache,
      };
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
      workerRef.current.postMessage(ask);
    },
    [script, base, language, here, cache],
  );

  // Ready for the first question
  useEffect(() => {
    if (!open || script === undefined || savesData()) return undefined;
    let isGone = false;
    const prepare = async (): Promise<void> => {
      const kept = await isKept(cache);
      if (kept && !isGone && workerRef.current === undefined) send('');
    };
    void prepare();
    return () => {
      isGone = true;
    };
  }, [open, script, cache, send]);

  const isAsking = isWanted && script !== undefined;
  useEffect(() => {
    // An answer that is still on its way is for something else
    askedRef.current = { id: askedRef.current.id + 1, text: typed, since: performance.now() };
    if (!isAsking || savesData()) {
      setFound(NOTHING);
      return undefined;
    }
    const timer = setTimeout(() => {
      send(typed);
    }, PAUSE);
    return () => {
      clearTimeout(timer);
    };
  }, [isAsking, typed, send]);
  const isShown = isAsking && isTypedOn(found.text, typed);
  return { ids: isShown ? found.ids : [], isAbove: !isBelow, isLate: found.isLate };
}

/** Keeps a press from reaching a row. */
function stop(event: MouseEvent): void {
  if (!(event.target instanceof Element) || event.target.closest('[role=option]') === null) return;
  event.preventDefault();
  event.stopPropagation();
}

type Rows = { text: string; hasAbove: boolean; isLate: boolean; first: string | undefined };
type Last = { text: string; hasAbove: boolean; hasMoved: boolean; kept: string | undefined };

/**
 * The row that stays chosen when others come late above it while the text is the same: the one that was `first`. Those that
 * come at once are chosen themselves. Either way nothing can be pressed for a moment, as a finger may be on its way to a row
 * that has just moved.
 */
export function useSteady({ text, hasAbove, isLate, first }: Rows): string | undefined {
  const [last, setLast] = useState<Last>({ text, hasAbove, hasMoved: false, kept: undefined });
  const isSame = last.text === text && last.hasAbove === hasAbove;
  const hasMoved = last.text === text && hasAbove && !last.hasAbove;
  const now = isSame
    ? last
    : { text, hasAbove, hasMoved, kept: hasMoved && isLate ? first : undefined };
  // While drawing, so that no frame shows another choice
  if (!isSame) setLast(now);
  useEffect(() => {
    if (!now.hasMoved) return undefined;
    addEventListener('click', stop, { capture: true });
    const end = (): void => {
      removeEventListener('click', stop, { capture: true });
    };
    const timer = setTimeout(end, GUARD);
    return () => {
      clearTimeout(timer);
      end();
    };
  }, [now.hasMoved, text]);
  return now.kept;
}
