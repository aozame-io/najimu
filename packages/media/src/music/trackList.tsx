/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, useKeptFocus } from '#core/internal';
import { PlayIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { type LookProps, VisuallyHidden, Skeleton } from '#ui';
import {
  enCommon,
  cx,
  lookOf,
  LoadLine,
  loadState,
  formatTime,
  useKept,
  useNow,
} from '#ui/internal';

import { Cover } from './cover';
import type { Track } from './playQueue';
import { enMusic } from './wordsMusic';

import s from './trackList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enMusic);

export type TrackListProps = LookProps & {
  /** The tracks, in the order of the list. */
  tracks: readonly Track[];
  /** The name of the list for screen readers: the title of the album or the playlist. */
  label: string;
  /** The id of the track that is the one in the player. */
  current?: string | undefined;
  /** Whether that track is playing: its sign moves, and a screen reader hears "Now playing". */
  playing?: boolean;
  /** Called when a track is pressed. */
  onPlay: (track: Track) => void;
  /** Small covers in place of the numbers: for a playlist of tracks from many albums. */
  covers?: boolean;
  /** At the end of each row: a menu, a button to like it. */
  actions?: (track: Track) => ReactNode;
  /** The tracks are being fetched: `true`, or the text to say. With tracks there, they stay. */
  loading?: boolean | string;
  /** They could not be fetched: the message for the user. */
  error?: ReactNode;
  /** With `error`, a button to try again. */
  onRetry?: () => void;
  /** Shown when there are no tracks. */
  empty?: ReactNode;
};

/** Three bars for the track that is in the player. They move while it plays. */
function Bars({ moving }: { moving: boolean }) {
  return (
    <span className={cx(s['bars'], moving && s['is-moving'])} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/** What every row is told of the list. */
type Shared = {
  onPlay: (id: string) => void;
  covers: boolean;
  hasActions: boolean;
};

type RowProps = {
  track: Track;
  place: number;
  isCurrent: boolean;
  isPlaying: boolean;
  actions: ReactNode;
  list: Shared;
};

function Row({ track, place, isCurrent, isPlaying, actions, list }: RowProps) {
  const words = useWords();
  // Played from a queue, it leaves the queue
  const keptRef = useKeptFocus();
  return (
    <li ref={keptRef} className={cx(s['row'], isCurrent && s['is-current'])}>
      <button
        type="button"
        className={s['main']}
        disabled={track.disabled}
        aria-current={isCurrent ? 'true' : undefined}
        onClick={() => list.onPlay(track.id)}
      >
        <span className={s['lead']}>
          {list.covers ? <Cover src={track.artwork} /> : null}
          {isCurrent ? (
            <Bars moving={isPlaying} />
          ) : (
            <>
              {list.covers ? null : <span className={s['number']}>{place}</span>}
              <span className={s['go']} aria-hidden="true">
                <PlayIcon />
              </span>
            </>
          )}
        </span>
        <span className={s['titles']}>
          <span className={s['title']}>{track.title}</span>
          {track.artist === undefined ? null : <span className={s['artist']}>{track.artist}</span>}
        </span>
        {isPlaying ? <VisuallyHidden>{words.nowPlaying}</VisuallyHidden> : null}
      </button>
      {track.album === undefined ? null : <span className={s['album']}>{track.album}</span>}
      {list.hasActions ? <span className={s['actions']}>{actions}</span> : null}
      <span className={s['duration']}>
        {track.duration === undefined ? null : formatTime(track.duration)}
      </span>
    </li>
  );
}

/**
 * The tracks of an album or a playlist. A press plays a track. The one in the player is marked, and
 * a track that is `disabled` is shown and cannot be pressed.
 */
export function TrackList({
  tracks,
  label,
  current,
  playing = false,
  onPlay,
  covers = false,
  actions,
  loading = false,
  error,
  onRetry,
  empty,
  ...look
}: TrackListProps) {
  const words = useWords();
  const load = loadState(words, { loading, error });
  const none = tracks.length === 0;
  // The next track, and play and pause, change one or two rows of a long list
  const kept = useKept();
  const now = useNow({ tracks, onPlay });
  const play = (id: string): void => {
    const track = now.current.tracks.find((one) => one.id === id);
    if (track !== undefined) now.current.onPlay(track);
  };
  const list = { onPlay: play, covers, hasActions: actions !== undefined };
  return (
    <div {...lookOf(s['track-list'], look)} aria-busy={load.busy}>
      {none && load.isLoading ? (
        <span className={s['waiting']}>
          <Skeleton lines={4} />
        </span>
      ) : null}
      {none ? null : (
        <ol className={s['rows']} aria-label={label}>
          {tracks.map((track, i) => {
            const { id, title, artist, album, artwork, duration, disabled } = track;
            const isCurrent = id === current;
            const own = {
              isCurrent,
              isPlaying: isCurrent && playing,
              actions: actions?.(track),
              place: i + 1,
            };
            const about = [title, artist, album, artwork, duration, disabled];
            const from = [words, ...about, ...Object.values(own), covers, list.hasActions];
            return kept(id, from, () => <Row track={track} {...own} list={list} />);
          })}
        </ol>
      )}
      {none && load.isLoading ? null : <LoadLine state={load} onRetry={onRetry} />}
      <VisuallyHidden status>{load.said}</VisuallyHidden>
      {none && load.said === null && empty !== undefined ? (
        <span className={s['state']}>{empty}</span>
      ) : null}
    </div>
  );
}
