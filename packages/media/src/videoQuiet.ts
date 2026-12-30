import { useEffect, useMemo, useRef, useState } from '#jsx';

/** How long the bar stays after the last sign of the person, in milliseconds. */
const REST = 3000;

export type VideoBarSight = {
  /** Out of sight. Its buttons are still there for the keyboard and for screen readers. */
  hidden: boolean;
  /** The last to touch the player was a finger: it gets the large button. */
  touched: boolean;
  /** Shows the bar for a while. */
  wake: () => void;
  /** The same at this moment, for what a press does. */
  isTouch: () => boolean;
  /** Shows the bar, or hides it: what a tap on the picture does. */
  flip: () => void;
};

/** Someone is at the bar: the keyboard is in it, a menu is open, something is held, the mouse is over it. */
const isUsed = (bar: HTMLElement, pointer: string): boolean =>
  bar.querySelector(':focus-visible, :active, [open]') !== null ||
  (pointer === 'mouse' && bar.matches(':hover'));

/**
 * Whether the bar over the picture can be seen. While `rests` it goes away after a while, and comes back
 * with the mouse, a tap or the keyboard. Else it stays.
 */
export function useBarSight(
  root: HTMLElement | null,
  bar: HTMLElement | null,
  rests: boolean,
): VideoBarSight {
  const [away, setAway] = useState(false);
  const [touched, setTouched] = useState(false);
  const pointerRef = useRef('');
  const awayRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const restsRef = useRef(rests);

  const calls = useMemo(() => {
    const show = (isAway: boolean): void => {
      awayRef.current = isAway;
      setAway(isAway);
    };
    const wake = (): void => {
      clearTimeout(timerRef.current);
      show(false);
      if (restsRef.current) timerRef.current = setTimeout(rest, REST);
    };
    const rest = (): void => {
      clearTimeout(timerRef.current);
      if (!restsRef.current || bar === null) return;
      if (isUsed(bar, pointerRef.current)) wake();
      else show(true);
    };
    const flip = (): void => {
      if (awayRef.current) wake();
      else rest();
    };
    return { wake, rest, flip, isTouch: () => pointerRef.current === 'touch' };
  }, [bar]);

  useEffect(() => {
    restsRef.current = rests;
    calls.wake();
    return () => clearTimeout(timerRef.current);
  }, [calls, rests]);

  useEffect(() => {
    if (root === null || bar === null) return undefined;
    const { wake, rest } = calls;
    const isInBar = (event: Event): boolean =>
      event.target instanceof Node && bar.contains(event.target);
    const pressed = (event: PointerEvent): void => {
      pointerRef.current = event.pointerType;
      setTouched(event.pointerType === 'touch');
      // A finger on the picture may be about to scroll the page: that is told by the click
      if (event.pointerType !== 'touch' || isInBar(event)) wake();
    };
    const moved = (event: PointerEvent): void => {
      if (event.pointerType === 'touch' && !isInBar(event)) return;
      pointerRef.current = event.pointerType;
      wake();
    };
    const left = (event: PointerEvent): void => {
      if (event.pointerType !== 'touch') rest();
    };
    const focused = (event: FocusEvent): void => {
      if (isInBar(event)) wake();
    };
    root.addEventListener('pointerdown', pressed);
    root.addEventListener('pointermove', moved);
    root.addEventListener('pointerleave', left);
    root.addEventListener('focusin', focused);
    return () => {
      root.removeEventListener('pointerdown', pressed);
      root.removeEventListener('pointermove', moved);
      root.removeEventListener('pointerleave', left);
      root.removeEventListener('focusin', focused);
    };
  }, [root, bar, calls]);

  return {
    hidden: rests && away,
    touched,
    wake: calls.wake,
    flip: calls.flip,
    isTouch: calls.isTouch,
  };
}

/** Whether a press was on the element. */
export function isOver(
  el: HTMLElement | null,
  { clientX, clientY }: { clientX: number; clientY: number },
): boolean {
  if (el === null) return false;
  const { left, right, top, bottom } = el.getBoundingClientRect();
  return left <= clientX && clientX <= right && top <= clientY && clientY <= bottom;
}

/** The height of a line of captions, as a part of the picture: from the WebVTT standard. */
const LINE = 0.0533;

/** Moves the captions of the browser above the bar, and the large button, while they are there. One with a place of its own keeps it. */
export function useCaptionsAbove(
  video: HTMLVideoElement | null,
  bar: HTMLElement | null,
  big: HTMLElement | null,
  above: boolean,
  count: number,
): void {
  const movedRef = useRef(new WeakSet<TextTrackCue>());
  useEffect(() => {
    if (video === null || bar === null || count === 0) return undefined;
    const tracks = [...video.textTracks];
    const place = (): void => {
      const line = Math.max(video.clientHeight * LINE, 1);
      const foot = video.getBoundingClientRect().bottom;
      const button = big?.getBoundingClientRect();
      const lineOf = (text: string): number => {
        const own = 1 + (text.match(/\n/gu)?.length ?? 0);
        const low = Math.ceil(bar.offsetHeight / line) + own;
        // Between the bar and the button, or above both
        return button === undefined || foot - low * line > button.bottom
          ? -low
          : -(Math.ceil((foot - button.top) / line) + own);
      };
      tracks.forEach((track) => {
        [...(track.activeCues ?? [])].forEach((cue) => {
          if (!(cue instanceof VTTCue)) return;
          const moved = movedRef.current;
          if (above && (cue.line === 'auto' || moved.has(cue))) {
            moved.add(cue);
            cue.line = lineOf(cue.text);
          } else if (!above && moved.has(cue)) {
            moved.delete(cue);
            cue.line = 'auto';
          }
        });
      });
    };
    place();
    tracks.forEach((track) => {
      track.addEventListener('cuechange', place);
    });
    return () => {
      tracks.forEach((track) => {
        track.removeEventListener('cuechange', place);
      });
    };
  }, [video, bar, big, above, count]);
}
