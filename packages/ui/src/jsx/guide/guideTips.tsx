/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useId, useLayoutEffect, useRef, type ReactNode } from '#jsx';

import { cx } from '../../shared/dom';
import { MANUAL } from '../overlays/popup';
import { holdGuideTips } from './guideTipsHold';

import m from '../../shared/motion.module.css';
import o from '../overlays/overlay.module.css';

export type GuideTip = {
  /** A CSS selector of what it is about: a field, a button. It can come and go. */
  target: string;
  /** What to know about it. Nothing to press: it is read along with the name of the field. */
  text: ReactNode;
};

export type GuideTipsProps = {
  /** The tips, one for each thing on the page. */
  tips: readonly GuideTip[];
};

/**
 * Explains fields and buttons of a screen without changing them: the words show while the pointer or
 * the focus is on one. Once in the app or on a page. Where you write the control yourself, use the
 * `hint` of `FormField`, or `Tooltip`.
 */
export function GuideTips({ tips }: GuideTipsProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const targets = tips.map(({ target }) => target);
  const targetsRef = useRef(targets);
  useLayoutEffect(() => {
    targetsRef.current = targets;
  });
  // Before the paint: `useEffect` runs after it, and a field entered until then would get no words
  useLayoutEffect(
    () => (ref.current === null ? undefined : holdGuideTips(ref.current, () => targetsRef.current)),
    [],
  );
  return (
    <div ref={ref}>
      {tips.map(({ target, text }, i) => (
        <span
          key={target}
          {...MANUAL}
          className={cx(o['tooltip'], m['pops'])}
          id={`${id}-${String(i)}`}
          role="tooltip"
        >
          {text}
        </span>
      ))}
    </div>
  );
}
