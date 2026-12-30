/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { ChevronLeftIcon, ChevronRightIcon } from '#icons';
import { useEffect, useLayoutEffect, useRef, useState } from '#jsx';
import { IconButton, type LookProps } from '#ui';
import { cx, lookOf } from '#ui/internal';

import { columnsFor } from './callLayout';
import { CallSound } from './callSound';
import { CallTile, type CallPerson } from './callTile';
import { enCall } from './wordsCall';

import s from './callGrid.module.css';

const useWords = /* @__PURE__ */ wordsOf(enCall);

export type CallGridProps = Omit<LookProps, 'size'> & {
  /** Who takes part, the most important first. The person at the screen has `mine`. */
  people: readonly CallPerson[];
  /** What they are, for screen readers: `People in the call`. */
  label?: string | undefined;
  /**
   * The id of the one that is shown large, `null` for nobody. Left out, the grid keeps it itself: a screen
   * that is shared is large until the person chooses something else.
   */
  pinned?: string | null | undefined;
  /** Somebody was made large, or small again. Called with their id, or `null` for nobody. */
  onPinnedChange?: ((pinned: string | null) => void) | undefined;
  /** The most tiles at once, 9 if left out. The others are behind a button, and are still heard. */
  max?: number | undefined;
  /** The speaker the voices come out of: an id of `useCallDevices`. */
  speaker?: string | undefined;
};

/** In how many columns the tiles are the largest in their place, as it is now. */
function useColumns(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (el === null || typeof ResizeObserver !== 'function') return undefined;
    const observer = new ResizeObserver(() => {
      setBox({ width: el.clientWidth, height: el.clientHeight });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, columns: columnsFor(count, box.width, box.height) };
}

/** Which one is large. What the person chose goes, until another screen is shared or this one is over. */
function useLarge({ people, pinned, onPinnedChange }: CallGridProps) {
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);
  const screens = people
    .filter(({ screen }) => screen === true)
    .map(({ id }) => id)
    .join('\n');
  useEffect(() => setChosen((was) => (was === null ? undefined : was)), [screens]);
  const wanted = pinned === undefined ? chosen : pinned;
  const large =
    wanted === null
      ? undefined
      : (people.find(({ id }) => id === wanted) ?? people.find(({ screen }) => screen === true));
  const pin = (id: string | null): void => {
    setChosen(id);
    onPinnedChange?.(id);
  };
  return { large, pin };
}

/**
 * The people in a call, as large as the place allows. Give it a height, such as that of the window. One can
 * be shown large, with the others beside it. It plays their sound too.
 */
export function CallGrid(props: CallGridProps) {
  const { people, label, max = 9, speaker, accent, className, style } = props;
  const words = useWords();
  const { large, pin } = useLarge(props);
  const [at, setAt] = useState(0);
  const others = people.filter((person) => person !== large);
  // Two people: the own picture is small in a corner, so that the other one has the room
  const own = others.find(({ mine, screen }) => mine === true && screen !== true);
  const isPair = large === undefined && people.length === 2 && own !== undefined;
  const listed = isPair ? others.filter((person) => person !== own) : others;
  const most = Math.max(1, Math.floor(max));
  const pages = Math.max(1, Math.ceil(listed.length / most));
  // People leave while a later page is shown
  const page = Math.min(at, pages - 1);
  const shown = listed.slice(page * most, (page + 1) * most);
  const { ref, columns } = useColumns(shown.length);
  const rows = Math.ceil(shown.length / columns);

  // The tile moves to another place when it is pinned, and its button with it: the focus goes along
  const pressedRef = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    const pressed = pressedRef.current;
    if (pressed === undefined) return;
    pressedRef.current = undefined;
    const stage = ref.current;
    // On another page now, or the only ones left are two: then what is nearest to it
    const places = [...(stage?.querySelectorAll<HTMLElement>('[data-person]') ?? [])];
    const place = places.find((el) => el.dataset['person'] === pressed) ?? stage;
    const next = place?.querySelector<HTMLElement>('[aria-pressed]') ?? stage;
    next?.focus({ preventScroll: true });
  }, [large?.id, ref]);

  const counts: Record<string, string> = { '--columns': String(columns), '--rows': String(rows) };
  const tile = ({ id, ...person }: CallPerson, isLarge: boolean) => (
    <CallTile
      {...person}
      className={s['tile']}
      pinned={isLarge}
      onPinnedChange={
        // One alone, or two with the own one in the corner, have nothing to be larger than
        isPair || people.length < 2
          ? undefined
          : (next) => {
              pressedRef.current = id;
              pin(next ? id : null);
            }
      }
    />
  );
  const list = (
    <ul
      className={cx(large === undefined ? s['tiles'] : s['strip'])}
      style={counts}
      aria-label={label ?? words.callPeople}
    >
      {shown.map((person) => (
        <li key={person.id} className={s['place']} data-person={person.id}>
          {tile(person, false)}
        </li>
      ))}
    </ul>
  );
  return (
    <div {...lookOf(s['grid'], { accent, className, style })}>
      <div ref={ref} className={s['stage']} tabIndex={-1}>
        {large === undefined ? null : (
          <div key={large.id} className={s['large']} data-person={large.id}>
            {tile(large, true)}
          </div>
        )}
        {shown.length === 0 ? null : list}
        {isPair ? (
          <div className={s['corner']} data-person={own.id}>
            {tile(own, false)}
          </div>
        ) : null}
      </div>
      {pages === 1 ? null : (
        <div className={s['pages']}>
          <IconButton
            size="s"
            icon={<ChevronLeftIcon />}
            label={words.callPrevious}
            aria-disabled={page === 0 ? 'true' : undefined}
            onClick={() => setAt(Math.max(0, page - 1))}
          />
          <span role="status">{words.callPage(page + 1, pages)}</span>
          <IconButton
            size="s"
            icon={<ChevronRightIcon />}
            label={words.callNext}
            aria-disabled={page === pages - 1 ? 'true' : undefined}
            onClick={() => setAt(Math.min(pages - 1, page + 1))}
          />
        </div>
      )}
      <CallSound
        streams={people.filter(({ mine }) => mine !== true).map(({ stream }) => stream)}
        speaker={speaker}
      />
    </div>
  );
}
