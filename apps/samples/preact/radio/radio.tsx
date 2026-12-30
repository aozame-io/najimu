/** @jsxImportSource preact */
import { HeartIcon } from '@najimu/icons/preact';
/** A music app: the sound goes on while the page changes, and the player stays at the bottom. */
import {
  AlbumCard,
  NowPlaying,
  PlayerBar,
  TrackList,
  useCoverBackdrop,
  usePlayer,
  type Track,
} from '@najimu/media/preact';
import {
  AppLayout,
  Card,
  Dialog,
  Grid,
  Heading,
  Muted,
  Stack,
  Timer,
  ToggleButton,
  VisuallyHidden,
} from '@najimu/ui/preact';
import { useMemo, useRef, useState } from 'preact/hooks';

import { useTexts } from '../shown';
import { RADIO_TEXTS, TRACK_IDS, TUNES } from './texts';
import { coverOf, secondsOf, soundOf } from './tunes';

import s from './radio.module.css';

const PLAYER = 'player';

function useTracks(): Track[] {
  const t = useTexts(RADIO_TEXTS);
  const made = useMemo(
    () =>
      TRACK_IDS.map((id) => ({
        id,
        artwork: coverOf(TUNES[id]),
        duration: secondsOf(TUNES[id]),
        src: soundOf(TUNES[id]),
      })),
    [],
  );
  return useMemo(
    () => made.map((track) => ({ ...track, title: t.tracks[track.id], artist: t.host })),
    [made, t],
  );
}

export function Radio() {
  const t = useTexts(RADIO_TEXTS);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [liked, setLiked] = useState<readonly string[]>(['rain']);
  const tracks = useTracks();
  const player = usePlayer(audioRef, { tracks, startAt: 'lamps' });
  const { track, state, controls } = player;
  const backdrop = useCoverBackdrop(track?.artwork);
  const mood = TRACK_IDS.find((id) => id === track?.id);
  return (
    <>
      <AppLayout title={t.title}>
        <Stack gap="xl">
          <Stack gap="s">
            <Heading level={1}>{t.heading}</Heading>
            <Muted>{t.intro}</Muted>
          </Stack>
          <Heading level={2}>{t.moods}</Heading>
          <Grid column="s">
            {(['calm', 'awake'] as const).map((id) => {
              const first = TRACK_IDS.find((one) => TUNES[one].mood === id) ?? 'lamps';
              const isOn = state.playing && mood !== undefined && TUNES[mood].mood === id;
              return (
                <AlbumCard
                  key={id}
                  title={t.moodNames[id].title}
                  subtitle={t.moodNames[id].text}
                  artwork={coverOf(TUNES[first])}
                  playing={isOn}
                  onPlay={() => (isOn ? controls.toggle() : player.playTrack(first))}
                />
              );
            })}
          </Grid>
          <Heading level={2}>{t.tonight}</Heading>
          <TrackList
            label={t.tonight}
            tracks={tracks}
            covers
            current={track?.id}
            playing={state.playing}
            onPlay={({ id }) => player.playTrack(id)}
            // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
            actions={({ id, title }) => (
              <ToggleButton
                size="s"
                pressed={liked.includes(id)}
                onChange={(on) =>
                  setLiked((all) => (on ? [...all, id] : all.filter((other) => other !== id)))
                }
              >
                <HeartIcon />
                <VisuallyHidden>{t.like(title)}</VisuallyHidden>
              </ToggleButton>
            )}
          />
          <Card title={t.sleep} level={2}>
            <Stack>
              <Muted>{t.sleepHint}</Muted>
              <Timer label={t.sleep} duration={15 * 60} onDone={controls.pause} />
            </Stack>
          </Card>
          <Muted>{t.made}</Muted>
        </Stack>
      </AppLayout>
      <div className={s['player']}>
        <PlayerBar player={player} onOpen={() => dialogRef.current?.showModal()} />
      </div>
      <Dialog id={PLAYER} ref={dialogRef} title={t.player} wide>
        <NowPlaying player={player} backdrop={backdrop} />
      </Dialog>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- the tunes have no words */}
      <audio ref={audioRef} preload="metadata" />
    </>
  );
}
