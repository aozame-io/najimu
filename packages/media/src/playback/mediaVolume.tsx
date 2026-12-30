/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { VolumeIcon, VolumeOffIcon } from '#icons';
import { IconButton, type LookProps, useLocale } from '#ui';
import {
  enCommon,
  cx,
  lookOf,
  inputOf,
  type FieldEvent,
  percent,
  Track,
  sliderStyles as r,
} from '#ui/internal';

import s from './mediaSeek.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon);

export type MediaVolumeProps = LookProps & {
  /** From 0 to 1. */
  volume: number;
  /** Whether the sound is off. */
  muted?: boolean;
  /** The slider was moved. Called with the volume, from 0 to 1. */
  onVolumeChange: (volume: number) => void;
  /** With it there is a button that turns the sound off and on again. */
  onMutedChange?: (muted: boolean) => void;
  disabled?: boolean;
};

/**
 * The volume of a player, and a button that mutes it. Its values are those of `useMedia`. Muted, the
 * line is at 0 and keeps the volume to come back to. An iPhone sets the volume with its own buttons
 * only: leave this out there.
 */
export function MediaVolume({
  volume,
  muted = false,
  onVolumeChange,
  onMutedChange,
  disabled = false,
  ...look
}: MediaVolumeProps) {
  const words = useWords();
  const locale = useLocale(undefined);
  const level = muted ? 0 : Math.round(Math.min(Math.max(volume, 0), 1) * 100);
  const format = new Intl.NumberFormat(locale, { style: 'percent' });
  return (
    <span {...lookOf(s['volume'], look)}>
      {onMutedChange === undefined ? null : (
        <IconButton
          size="s"
          icon={level === 0 ? <VolumeOffIcon /> : <VolumeIcon />}
          label={words.mute}
          aria-pressed={muted ? 'true' : 'false'}
          disabled={disabled}
          onClick={() => onMutedChange(!muted)}
        />
      )}
      <span className={cx(r['rail'], s['level'])}>
        <Track from={0} to={percent(level, 0, 100)} />
        <input
          className={r['input']}
          type="range"
          min={0}
          max={100}
          step={5}
          value={level}
          disabled={disabled}
          aria-label={words.volume}
          aria-valuetext={format.format(level / 100)}
          onInput={(e: FieldEvent) => onVolumeChange(Number(inputOf(e)?.value) / 100)}
        />
      </span>
    </span>
  );
}
