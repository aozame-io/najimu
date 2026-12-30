import { useEffect, useRef } from '#jsx';

/**
 * Finds the row that came after the app was asked for one, wherever it was sorted to. The app may add it
 * at once, or when its server has answered.
 */
export function useAddedRow(
  rows: readonly { id: string }[],
  onFound: (at: number) => void,
): (ask: (() => void) | undefined) => void {
  const beforeRef = useRef<ReadonlySet<string> | undefined>(undefined);
  useEffect(() => {
    const before = beforeRef.current;
    if (before === undefined) return;
    const at = rows.findIndex(({ id }) => !before.has(id));
    if (at === -1) return;
    beforeRef.current = undefined;
    onFound(at);
  });
  return (ask) => {
    beforeRef.current = new Set(rows.map(({ id }) => id));
    ask?.();
  };
}
