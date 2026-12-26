/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { useEffect, useRef } from '#jsx';
import { cx } from '#ui/internal';

import { type Angle, type AngleId, angleOf, FRONT, MAX_ANGLE, pulled } from './deviceTilt';
import { enDevice } from './wordsDevice';

import s from './turnPad.module.css';

const useWords = /* @__PURE__ */ wordsOf(enDevice);

/** Degrees that a drag turns the device by. */
const PER_PIXEL = 0.4;
const STEP = 5;
const BIG_STEP = 15;

/** To the right and down, in steps. */
const ARROWS: Readonly<Record<string, readonly [right: number, down: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** What is used of the events, which each framework types in its own way. */
type Press = Pick<PointerEvent, 'button' | 'pointerId' | 'clientX' | 'clientY'>;
type Key = Pick<
  KeyboardEvent,
  'key' | 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey' | 'preventDefault' | 'stopPropagation'
>;

export type TurnPadProps = {
  /** How the device is turned now: a name such as `left`, or degrees up to 75. */
  angle: AngleId | Angle;
  /** Called with the new `angle`, while it is dragged and for each key. */
  onAngle: (angle: Angle) => void;
  /** The name of the device that it turns, for screen readers. */
  name?: string | undefined;
  /**
   * For another place than all of the element around it, or for `touch-action: none` where the page does
   * not scroll: a swipe up or down then turns the device too.
   */
  className?: string | undefined;
};

/**
 * Lies over a device that your app draws with `DeviceArt` and turns it, as if its front was held by the
 * pointer. The arrow keys do the same; a double click or Home shows the front. It fills the element
 * around it, which needs a `position`.
 */
export function TurnPad({ angle: seenFrom, onAngle, name, className }: TurnPadProps) {
  const words = useWords();
  const angle = angleOf(seenFrom);
  const ref = useRef<HTMLDivElement>(null);
  const dragRef = useRef<AbortController>(undefined);
  // A drag goes on while it is drawn again, and calls what was given last
  const onAngleRef = useRef(onAngle);
  useEffect(() => {
    onAngleRef.current = onAngle;
  });
  useEffect(() => {
    // The frameworks do not agree on the name of its attribute
    const reset = (): void => onAngleRef.current(FRONT);
    const pad = ref.current;
    pad?.addEventListener('dblclick', reset);
    return () => {
      pad?.removeEventListener('dblclick', reset);
      dragRef.current?.abort();
    };
  }, []);

  const startDrag = (e: Press): void => {
    const pad = ref.current;
    if (e.button !== 0 || pad === null) return;
    // Not everywhere: a test page has none
    if ('setPointerCapture' in pad) pad.setPointerCapture(e.pointerId);
    dragRef.current?.abort();
    const drag = new AbortController();
    dragRef.current = drag;
    const { signal } = drag;
    const move = (to: PointerEvent): void => {
      if (to.pointerId !== e.pointerId) return;
      const [right, down] = [to.clientX - e.clientX, to.clientY - e.clientY];
      onAngleRef.current(pulled(angle, right * PER_PIXEL, down * PER_PIXEL));
    };
    const end = (by: PointerEvent): void => {
      if (by.pointerId === e.pointerId) drag.abort();
    };
    pad.addEventListener('pointermove', move, { signal });
    pad.addEventListener('pointerup', end, { signal });
    pad.addEventListener('pointercancel', end, { signal });
  };

  const turnByKey = (e: Key): void => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const [right, down] = ARROWS[e.key] ?? [];
    if (e.key === 'Home') onAngle(FRONT);
    else if (right === undefined || down === undefined) return;
    else {
      const by = e.shiftKey ? BIG_STEP : STEP;
      onAngle(pulled(angle, right * by, down * by));
    }
    e.preventDefault();
    e.stopPropagation();
  };

  // A slider for both ways, and its text says both
  return (
    <div
      ref={ref}
      className={cx(s['pad'], className)}
      role="slider"
      tabIndex={0}
      title={words.turnDeviceHow}
      aria-label={words.turnDevice(name)}
      aria-valuemin={-MAX_ANGLE}
      aria-valuemax={MAX_ANGLE}
      aria-valuenow={angle.y}
      aria-valuetext={words.deviceAngle(angle.x, angle.y)}
      onPointerDown={(e: Press) => startDrag(e)}
      onKeyDown={(e: Key) => turnByKey(e)}
    />
  );
}
