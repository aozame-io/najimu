/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';

import { cx } from '../../shared/dom';
import { enCommon } from '../words/wordsCommon';
import type { SideShape } from './appSides';

import s from './appLayout.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

type HandleProps = {
  handleRef: { current: HTMLDivElement | null };
  shape: SideShape;
  /** The id of the side it resizes, and what that side is called. */
  controls: string;
  label: string;
  /** 0 while the side is closed. */
  width: number;
  /** It closes the side, too. */
  closes?: boolean;
};

/** The edge of a side, to drag and to move with the keys. */
export function SideHandle({
  handleRef,
  shape,
  controls,
  label,
  width,
  closes = false,
}: HandleProps) {
  const words = useWords();
  return (
    <div
      ref={handleRef}
      className={cx(s['handle'], shape.side === 'start' && s['is-start'])}
      role="separator"
      tabIndex={0}
      aria-label={words.resize(label)}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={closes ? 0 : shape.limits.min}
      aria-valuemax={shape.limits.max}
    />
  );
}
