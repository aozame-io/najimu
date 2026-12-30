/** @jsxImportSource preact */
import { LOOKS, type LookId } from '../shared/looks';

import s from './bar.module.css';

/** A small picture of a look: its two backgrounds, its main color in both, and its corners. */
export function LookSample({ id }: { id: LookId }) {
  const { bg, accent, border, radius = 4 } = LOOKS[id].tokens;
  const pick = (color: typeof bg, theme: 'light' | 'dark'): string =>
    typeof color === 'object' ? color[theme] : (color ?? '#888');
  return (
    <span className={s['sample']} aria-hidden="true">
      {(['light', 'dark'] as const).map((theme) => (
        <span key={theme} style={{ background: pick(bg, theme), borderColor: pick(border, theme) }}>
          <span
            style={{ background: pick(accent, theme), borderRadius: `${String(radius / 2)}px` }}
          />
        </span>
      ))}
    </span>
  );
}
