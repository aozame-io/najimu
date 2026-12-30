/** Takes back what the user did to a `WidgetDashboard`, step by step, and does it again. */
import { useEffect, useLayoutEffect, useRef, useState } from '#jsx';

import type { ElementRef } from './gridOnPage';
import type { WidgetPlace } from './widgetTypes';

type Places = readonly WidgetPlace[];
type History = { past: readonly Places[]; future: readonly Places[] };

const NONE: History = { past: [], future: [] };
const MOST = 100;
/** What is typed with less time between it, in ms, is one step. */
const PAUSE = 1000;

const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** What of one widget was set, such as `orders settings note`. Undefined, where more than that is another. */
export function typedIn(before: Places, after: Places): string | undefined {
  if (before.length !== after.length) return undefined;
  const parts = after.flatMap((place) => {
    const was = before.find(({ id }) => id === place.id);
    if (was === undefined) return ['?', '?'];
    const isPlaced = (['column', 'row', 'width', 'height'] as const).some(
      (side) => was[side] !== undefined && was[side] !== place[side],
    );
    if (isPlaced) return ['?', '?'];
    const [old, now] = [was.settings ?? {}, place.settings ?? {}];
    const keys = [...new Set([...Object.keys(old), ...Object.keys(now)])];
    return [
      ...keys.filter((key) => old[key] !== now[key]).map((key) => `${place.id} settings ${key}`),
      ...(isSame(was.data, place.data) ? [] : [`${place.id} data`]),
      ...(was.title === place.title ? [] : [`${place.id} title`]),
    ];
  });
  return parts.length === 1 ? parts[0] : undefined;
}

export function useUndo(
  items: Places,
  onChange: ((items: WidgetPlace[]) => void) | undefined,
  isEditing: boolean,
) {
  const [history, setHistory] = useState(NONE);
  const { past, future } = history;
  const lastRef = useRef<{ typed: string | undefined; at: number } | undefined>(undefined);
  const wasEditingRef = useRef(isEditing);
  // What was done before is settled once the user is done
  useEffect(() => {
    if (wasEditingRef.current === isEditing) return;
    wasEditingRef.current = isEditing;
    lastRef.current = undefined;
    setHistory(NONE);
  }, [isEditing]);
  const go = (to: Places, next: History): void => {
    lastRef.current = undefined;
    setHistory(next);
    onChange?.([...to]);
  };
  const [before, after] = [past.at(-1), future.at(-1)];
  return {
    /** `follows` what was just done, such as the room that a longer text needs: that is no step of its own. */
    change: (next: WidgetPlace[], follows: boolean): void => {
      const { current: last } = lastRef;
      const now = Date.now();
      const typed = follows ? last?.typed : typedIn(items, next);
      const isOne =
        last !== undefined &&
        (follows || (typed !== undefined && typed === last.typed && now - last.at < PAUSE));
      lastRef.current = { typed, at: now };
      if (!isOne) setHistory({ past: [...past.slice(1 - MOST), items], future: [] });
      onChange?.(next);
    },
    undo: before && (() => go(before, { past: past.slice(0, -1), future: [...future, items] })),
    redo: after && (() => go(after, { past: [...past, items], future: future.slice(0, -1) })),
  };
}

type Go = (() => void) | undefined;
export type Steps = { undo: Go; redo: Go };

/** Text fields take back what is typed in them themselves. */
const isTyped = (target: EventTarget | null): boolean =>
  target instanceof Element &&
  target.closest('input:not([type="checkbox"], [type="radio"]), textarea, [contenteditable]') !==
    null;

/** Ctrl+Z or ⌘Z, and with Shift, or Ctrl+Y, the other way. */
export function useStepKeys(rootRef: ElementRef, { undo, redo }: Steps, isEditing: boolean): void {
  const isStepRef = useRef(false);
  useLayoutEffect(() => {
    const { current: root } = rootRef;
    if (root === null || !isEditing) return undefined;
    // The widget that had the focus can be gone with the step: the next one needs the keys too
    if (isStepRef.current && document.activeElement === document.body)
      root.focus({ preventScroll: true });
    isStepRef.current = false;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isTyped(e.target)) return;
      const key = e.key.toLowerCase();
      const isRedo = (key === 'z' && e.shiftKey) || (key === 'y' && e.ctrlKey);
      if (key !== 'z' && !isRedo) return;
      e.preventDefault();
      isStepRef.current = true;
      (isRedo ? redo : undo)?.();
    };
    root.addEventListener('keydown', onKeyDown);
    return () => root.removeEventListener('keydown', onKeyDown);
  });
}
