/** @jsxImportSource preact */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { followLinks, type Shown } from './navigation';
import { Shell } from './shell';

/** 開いているページ。近くのページへは、枠を残して移る */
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
