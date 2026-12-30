/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { useKeptFocus, wordsOf } from '#core/internal';
import {
  CaptionsIcon,
  ExpandIcon,
  FastForwardIcon,
  PauseIcon,
  PictureInPictureIcon,
  PlayIcon,
  RewindIcon,
  ShrinkIcon,
  TheaterIcon,
} from '#icons';
import { IconButton, MenuItem, useLocale, Menu } from '#ui';
import { cx, enCommon } from '#ui/internal';

import type { MediaControls, MediaState } from '../playback/media';
import { MediaSeek } from '../playback/mediaSeek';
import { MediaVolume } from '../playback/mediaVolume';
import type { VideoTrack } from './video';
import { enVideo } from './wordsVideo';

import s from './video.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enVideo);

type Switch = { can: boolean; on: boolean; toggle: () => void };

type VideoBarProps = {
  /** Gets the element of the bar. */
  onBar: (bar: HTMLElement | null) => void;
  className: string | undefined;
  state: MediaState;
  controls: MediaControls;
  disabled: boolean;
  skipSeconds: number;
  rates: readonly number[];
  tracks: readonly VideoTrack[];
  captions: { shown: number; show: (index: number) => void };
  pip: Switch;
  full: Switch;
  /** Goes to the corner of the page. Only inside a `MiniWindowHost`, while it is at its place. */
  onDock: (() => void) | undefined;
  theater: boolean | undefined;
  onTheaterChange: ((theater: boolean) => void) | undefined;
};

/** The buttons over the foot of the picture, dark as it is in a light app too. */
export function VideoBar({
  onBar,
  className,
  state,
  controls,
  disabled,
  skipSeconds,
  rates,
  tracks,
  captions,
  pip,
  full,
  onDock,
  theater,
  onTheaterChange,
}: VideoBarProps) {
  const words = useWords();
  // The page scrolls and the video goes to the corner: the button for it goes away
  const dockRef = useKeptFocus();
  const locale = useLocale(undefined);
  const times = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const rate = (value: number): string => `${times.format(value)}×`;
  return (
    <div
      ref={onBar}
      className={cx(s['bar'], className)}
      // Where it cannot be played the bar is below the picture, in the colors of the page
      data-najimu-theme={disabled ? undefined : 'dark'}
    >
      <MediaSeek
        className={s['seek']}
        time={state.time}
        duration={state.duration}
        buffered={state.buffered}
        onTimeChange={controls.seek}
        disabled={disabled}
      />
      <div className={s['buttons']}>
        <IconButton
          size="s"
          icon={state.playing ? <PauseIcon /> : <PlayIcon />}
          label={state.playing ? words.pause : words.play}
          disabled={disabled}
          onClick={controls.toggle}
        />
        <IconButton
          size="s"
          className={s['skip']}
          icon={<RewindIcon />}
          label={words.back(skipSeconds)}
          disabled={disabled}
          onClick={() => controls.skip(-skipSeconds)}
        />
        <IconButton
          size="s"
          className={s['skip']}
          icon={<FastForwardIcon />}
          label={words.ahead(skipSeconds)}
          disabled={disabled}
          onClick={() => controls.skip(skipSeconds)}
        />
        <MediaVolume
          className={s['volume']}
          volume={state.volume}
          muted={state.muted}
          onVolumeChange={(volume) => {
            controls.setMuted(false);
            controls.setVolume(volume);
          }}
          onMutedChange={controls.setMuted}
        />
        <span className={s['gap']} />
        <Menu
          label={`${words.speed}: ${rate(state.rate)}`}
          icon={<span className={s['rate']}>{rate(state.rate)}</span>}
          align="end"
        >
          {rates.map((one) => (
            <MenuItem
              key={one}
              title={rate(one)}
              checked={one === state.rate}
              onClick={() => controls.setRate(one)}
            />
          ))}
        </Menu>
        {tracks.length === 0 ? null : (
          <Menu label={words.captions} icon={<CaptionsIcon />} align="end">
            <MenuItem
              title={words.off}
              checked={captions.shown === -1}
              onClick={() => captions.show(-1)}
            />
            {tracks.map((track, index) => (
              <MenuItem
                key={track.src}
                title={track.label}
                checked={captions.shown === index}
                onClick={() => captions.show(index)}
              />
            ))}
          </Menu>
        )}
        {/* They come when the video is there. Without a key, hono/jsx makes one of the button after it, and the focus is on another one */}
        {pip.can ? (
          <IconButton
            size="s"
            key="picture"
            icon={<PictureInPictureIcon />}
            label={words.pictureInPicture}
            aria-pressed={pip.on ? 'true' : 'false'}
            onClick={pip.toggle}
          />
        ) : null}
        {onDock === undefined ? null : (
          <IconButton
            size="s"
            key="dock"
            ref={dockRef}
            icon={<ShrinkIcon />}
            label={words.smallWindow}
            onClick={onDock}
          />
        )}
        {theater === undefined ? null : (
          <IconButton
            size="s"
            key="theater"
            icon={<TheaterIcon />}
            label={words.theater}
            aria-pressed={theater ? 'true' : 'false'}
            onClick={() => onTheaterChange?.(!theater)}
          />
        )}
        {full.can ? (
          <IconButton
            size="s"
            key="full"
            icon={full.on ? <ShrinkIcon /> : <ExpandIcon />}
            label={full.on ? words.exitFullScreen : words.fullScreen}
            onClick={full.toggle}
          />
        ) : null}
      </div>
    </div>
  );
}
