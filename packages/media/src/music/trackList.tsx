/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf, useKeptFocus } from '#core/internal';
import { PlayIcon } from '#icons';
import type { ReactNode } from '#jsx';
import { type LookProps, VisuallyHidden, Skeleton } from '#ui';
import { enCommon, cx, lookOf, LoadLine, loadState, formatTime } from '#ui/internal';

import { Cover } from './cover';
import type { Track } from './playQueue';
import { enMusic } from './wordsMusic';

import s from './trackList.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCommon, enMusic);

export type TrackListProps = LookProps & {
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
  current: string | undefined;
  playing: boolean;
  onPlay: (track: Track) => void;
  covers: boolean;
  actions: ((track: Track) => ReactNode) | undefined;
};

function Row(props: { track: Track; place: number; list: Shared }) {
  const { track, place, list } = props;
  const words = useWords();
  const isCurrent = track.id === list.current;
  const isPlaying = isCurrent && list.playing;
  // Played from a queue, it leaves the queue
  const keptRef = useKeptFocus();
  return (
    <li ref={keptRef} className={cx(s['row'], isCurrent && s['is-current'])}>
      <button
        type="button"
        className={s['main']}
        disabled={track.disabled}
        aria-current={isCurrent ? 'true' : undefined}
        onClick={() => list.onPlay(track)}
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
      {list.actions === undefined ? null : (
        <span className={s['actions']}>{list.actions(track)}</span>
      )}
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
  return (
    <div {...lookOf(s['track-list'], look)} aria-busy={load.busy}>
      {none && load.isLoading ? (
        <span className={s['waiting']}>
          <Skeleton lines={4} />
        </span>
      ) : null}
      {none ? null : (
        <ol className={s['rows']} aria-label={label}>
          {tracks.map((track, i) => (
            <Row
              key={track.id}
              track={track}
              place={i + 1}
              list={{ current, playing, onPlay, covers, actions }}
            />
          ))}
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
