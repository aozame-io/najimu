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
/** By then the reader is reading the other rows, even without having touched anything. */
const LATE = 3000;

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
  /** Whether the reader has seen the other rows before these were there. */
  isSlow: boolean;
  /** Whether the reader is likely to be among the other rows by now. */
  isLate: boolean;
};

type Question = {
  text: string;
  /** Those that the words were found in. Undefined while they are loading. */
  headings: readonly string[] | undefined;
  /** The pages of those, the best first. */
  worded: readonly string[];
  /** The guide that is open, where a site has several: `ja/pwa/`. */
  here: string | undefined;
  /** Whether the search is open. */
  open: boolean;
};

type Found = { ids: readonly string[]; text: string; isSlow: boolean; isLate: boolean };
const NOTHING: Found = { ids: [], text: '', isSlow: false, isLate: false };

/** Sees whether the reader has begun to use the list. The arrow keys choose a row themselves (`CommandPalette`). */
function useTouched(isOpen: boolean) {
  const touchedRef = useRef(false);
  useEffect(() => {
    if (!isOpen) return undefined;
    const touch = (event: Event): void => {
      // A browser also tells of a pointer that rests while the rows move below it
      const rests =
        event.type === 'pointermove' &&
        event instanceof PointerEvent &&
        event.movementX === 0 &&
        event.movementY === 0;
      if (!rests) touchedRef.current = true;
    };
    const stop = new AbortController();
    const options = { capture: true, passive: true, signal: stop.signal };
    addEventListener('pointermove', touch, options);
    addEventListener('pointerdown', touch, options);
    addEventListener('wheel', touch, options);
    return () => {
      stop.abort();
    };
  }, [isOpen]);
  return touchedRef;
}

/**
 * Asks for a sentence, and where the words find little. While more is typed the last answer stays until the next one is
 * there, so that the rows do not jump with every letter.
 */
export function useMeaning(page: Page, { text, headings, worded, here, open }: Question): Near {
  const { site, slots } = useSite();
  const { key: language, hasMeaning } = useLanguage(page.code);
  const workerRef = useRef<Worker | undefined>(undefined);
  /** The last question, and since when the reader has seen what the words found for it. */
  const askedRef = useRef({ id: 0, text: '', since: 0 });
  const touchedRef = useTouched(open);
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
    (question: string, pages: readonly string[] = []): void => {
      if (script === undefined) return;
      workerRef.current ??= startWorker(new URL(base + script, location.href), {
        onAnswer: (answer) => {
          const { id, text: asked, since } = askedRef.current;
          if (answer.type === 'failed') setFailed(true);
          else if (answer.id === id) {
            const time = performance.now() - since;
            const isSlow = time > QUICK;
            const isLate = time > LATE || (isSlow && touchedRef.current);
            setFound({ ids: answer.found, text: asked, isSlow, isLate });
          }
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
        worded: pages,
        home: new URL(base + FOLDER, location.href).href,
        cache,
      };
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
      workerRef.current.postMessage(ask);
    },
    [script, base, language, here, cache, touchedRef],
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
  // Of the same text as `typed`
  const wordedRef = useRef(worded);
  useEffect(() => {
    wordedRef.current = worded;
  }, [worded]);
  useEffect(() => {
    // An answer that is still on its way is for something else
    askedRef.current = { id: askedRef.current.id + 1, text: typed, since: performance.now() };
    touchedRef.current = false;
    if (!isAsking || savesData()) {
      setFound(NOTHING);
      return undefined;
    }
    const timer = setTimeout(() => {
      send(typed, wordedRef.current);
    }, PAUSE);
    return () => {
      clearTimeout(timer);
    };
  }, [isAsking, typed, send, touchedRef]);
  const isShown = isAsking && isTypedOn(found.text, typed);
  const { isSlow, isLate } = found;
  return { ids: isShown ? found.ids : [], isAbove: !isBelow, isSlow, isLate };
}
