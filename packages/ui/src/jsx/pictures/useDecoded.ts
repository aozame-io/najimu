import { type ImageDecode, useImageDecode } from '#core/internal';
import { useEffect, useRef, useState } from '#jsx';

import { holdDecoded } from './decodedFiles';

type Decoded = { src: string; release: () => void } & (
  | { is: 'decoding' | 'failed' }
  | { is: 'done'; url: string }
);

/** Only while the same file is still asked for: another `src` has its own try. */
const over =
  (next: Decoded) =>
  (last: Decoded | undefined): Decoded | undefined =>
    last?.release === next.release ? next : last;

/**
 * The decoder for a file the browser cannot show, that of the component or of the provider, asked only
 * after the browser failed. `fail()` is for the picture's error: it says whether the decoder took the
 * file over.
 */
export function useDecoded(src: string, own?: ImageDecode) {
  const decode = useImageDecode(own);
  const [state, setState] = useState<Decoded | undefined>(undefined);
  /** Known before the next draw: the error may be told twice by then. */
  const askedRef = useRef<string | undefined>(undefined);
  const now = state?.src === src ? state : undefined;
  const release = now?.release;
  // The bytes it gave are held under an address of this page: let go of them with the picture
  useEffect(() => {
    if (release === undefined) return undefined;
    return () => {
      release();
      askedRef.current = undefined;
      // The same `src` may come back, and its file is gone
      setState((last) => (last?.release === release ? undefined : last));
    };
  }, [release]);
  const ask = async (decoder: ImageDecode): Promise<void> => {
    const file = holdDecoded(decoder, src);
    const held = { src, release: file.release };
    setState({ ...held, is: 'decoding' });
    try {
      const url = await file.address;
      setState(over({ ...held, is: 'done', url }));
    } catch {
      setState(over({ ...held, is: 'failed' }));
    }
  };
  const fail = (): boolean => {
    if (decode === undefined || now !== undefined) return false;
    if (askedRef.current !== src) {
      askedRef.current = src;
      void ask(decode);
    }
    return true;
  };
  return {
    url: now?.is === 'done' ? now.url : undefined,
    /** There is a decoder to ask. */
    decodes: decode !== undefined,
    asked: now !== undefined,
    decoding: now?.is === 'decoding',
    failed: now?.is === 'failed',
    fail,
    again: () => setState(undefined),
  };
}
