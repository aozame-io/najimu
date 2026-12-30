/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useEffect, useState } from '#jsx';

import { useFlowWords } from './flowWords';

import s from './flameGraph.module.css';

type FlameDetailProps = {
  plotRef: { readonly current: HTMLElement | null };
  /** The name, all that was spent, its share, and what was spent in it alone. */
  textOf: (id: string | null) => [string, string, string, string] | null;
};

/**
 * The numbers of the frame at the pointer or the focus, below the chart. It listens itself: with
 * thousands of frames, not all of them are drawn again each time the pointer goes on.
 */
export function FlameDetail({ plotRef, textOf }: FlameDetailProps) {
  const words = useFlowWords();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const plot = plotRef.current;
    if (plot === null) return undefined;
    const show = ({ target }: Event): void => {
      const frame = target instanceof Element ? target.closest<HTMLElement>('[data-id]') : null;
      if (frame !== null) setId(frame.dataset['id'] ?? null);
    };
    const leave = (): void => setId(null);
    plot.addEventListener('pointerover', show);
    plot.addEventListener('focusin', show);
    plot.addEventListener('pointerleave', leave);
    return () => {
      plot.removeEventListener('pointerover', show);
      plot.removeEventListener('focusin', show);
      plot.removeEventListener('pointerleave', leave);
    };
  }, [plotRef]);
  const [name, value, share, alone] = textOf(id) ?? ['', '', '', ''];
  // Screen readers have it at the frame itself
  return (
    <div className={s['detail']} aria-hidden="true">
      <span className={s['name']}>{name}</span>
      <b>{value}</b>
      <span>{share}</span>
      <span>{words.chartAlone(alone)}</span>
    </div>
  );
}
