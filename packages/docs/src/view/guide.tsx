/** @jsxImportSource preact */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { followLinks, type Shown } from './navigation';
import { Shell } from './shell';

/** The page that is open. The frame stays for the next one (navigation.ts). */
export function Guide({ first }: { first: Shown }) {
  const [shown, setShown] = useState(first);
  const pageRef = useRef(first.page);
  const drawnRef = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    pageRef.current = shown.page;
    drawnRef.current?.();
  }, [shown]);
  useLayoutEffect(() => {
    followLinks(
      () => pageRef.current,
      (next) =>
        new Promise((resolve) => {
          drawnRef.current = resolve;
          setShown(next);
        }),
    );
  }, []);
  return <Shell {...shown} />;
}
