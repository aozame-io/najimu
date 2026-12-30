/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { CloseIcon, ExpandIcon, MoveIcon, ShrinkIcon, UndoIcon } from '#icons';
import { useEffect, useMemo, useRef, useState, type ReactNode } from '#jsx';
import { IconButton } from '#ui';
import { enCommon, cx, holdSideWidth, type SideSize } from '#ui/internal';

import { enMedia } from '../pictures/wordsMedia';
import {
  cornerAt,
  createMiniWindowStore,
  DockContext,
  MiniWindowContext,
  nextCorner,
  useSnapshot,
  type MiniWindowCorner,
  type MiniWindowStore,
} from './miniWindow';
import { dragBox, useFocusInside, useOnScreen } from './miniWindowPlace';

import s from './miniWindow.module.css';

/** How wide it is, in px: at first, after "Larger", and as far as it can be dragged. */
const SMALL = 320;
const LARGE = 512;
const LIMITS = { min: 240, max: 960 };

const useWords = /* @__PURE__ */ wordsOf(enCommon, enMedia);

export type MiniWindowHostProps = {
  /** The corner the small window starts in. The person can move it. */
  corner?: MiniWindowCorner | undefined;
  /** The app, with the places where the player can be. */
  children?: ReactNode;
};

/** How wide the box can be in the window, with its distance from the edge on both sides. */
function roomFor(box: HTMLElement): number {
  const most = Number.parseFloat(getComputedStyle(box).maxWidth);
  return Number.isNaN(most) ? LIMITS.max : most;
}

function Window({ store, first }: { store: MiniWindowStore; first: MiniWindowCorner }) {
  const words = useWords();
  const { shown, placed, isAway } = useSnapshot(store);
  const [box, setBox] = useState<HTMLElement | null>(null);
  const [corner, setCorner] = useState(first);
  const [width, setWidth] = useState(SMALL);
  // The same function always: a new one would be called again with nothing, then with the box
  const keep = useMemo(
    () =>
      (el: HTMLElement | null): void => {
        Object.assign(store, { box: el });
        setBox(el);
      },
    [store],
  );

  const slot = shown !== undefined && placed?.name === shown.name ? placed.slot : undefined;
  const isSeen = useOnScreen(slot);
  const over = isSeen && !isAway;
  const docked = shown !== undefined && !over;
  useEffect(() => store.setDocked(docked), [store, docked]);
  useFocusInside(box, docked);

  // It grows away from the edge of the window that it is at
  const side = corner.endsWith('end') ? 'end' : 'start';
  const [edge, setEdge] = useState<HTMLElement | null>(null);
  const [most, setMost] = useState(LIMITS.max);
  useEffect(() => {
    if (box === null || !docked) return undefined;
    // No wider than the window leaves room for: a drag beyond that would seem to do nothing
    const read = (): void => setMost(Math.min(LIMITS.max, roomFor(box)));
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [box, docked]);
  const shownWidth = Math.min(width, most);
  const sizeRef = useRef<SideSize>({ ...LIMITS, width, side });
  useEffect(() => {
    sizeRef.current = { min: LIMITS.min, max: most, width: shownWidth, side };
  });
  useEffect(
    () => (edge === null ? undefined : holdSideWidth(edge, () => sizeRef.current, setWidth)),
    [edge],
  );
  const dock = useMemo(
    () => (): void => {
      store.dock();
      // The button that did it is not in the small window
      box?.focus();
    },
    [store, box],
  );
  const isLarge = width >= (SMALL + LARGE) / 2;

  if (shown === undefined) return null;
  const canDock = !docked && slot !== undefined;
  const back = (): void => {
    store.undock();
    if (slot === undefined) shown.onReturn?.();
    else slot.scrollIntoView({ block: 'center' });
    box?.focus();
  };
  return (
    <section
      ref={keep}
      tabIndex={-1}
      aria-label={shown.title}
      className={cx(
        s['window'],
        docked ? s['is-docked'] : s['is-over'],
        docked && s[`is-${corner}`],
      )}
      style={docked ? { width: `${String(width)}px` } : undefined}
    >
      {/* With a key each: else hono/jsx makes the bar out of the content when the edge comes, and the video starts anew */}
      {docked ? (
        <div
          key="edge"
          ref={setEdge}
          className={cx(s['edge'], side === 'start' && s['is-start'])}
          role="separator"
          tabIndex={0}
          aria-label={words.resize(shown.title)}
          aria-orientation="vertical"
          aria-valuenow={shownWidth}
          aria-valuemin={LIMITS.min}
          aria-valuemax={most}
        />
      ) : null}
      <div
        key="bar"
        className={s['bar']}
        hidden={!docked}
        onPointerDown={(event) => {
          if (box === null || !(event.target instanceof Element)) return;
          if (event.target.closest('button') !== null) return;
          const start = {
            pointerId: event.pointerId,
            clientX: event.clientX,
            clientY: event.clientY,
          };
          dragBox(box, start, (middle) =>
            setCorner(
              cornerAt(
                middle,
                { width: window.innerWidth, height: window.innerHeight },
                getComputedStyle(box).direction === 'rtl',
              ),
            ),
          );
        }}
      >
        <span className={s['title']}>{shown.title}</span>
        {slot === undefined && shown.onReturn === undefined ? null : (
          <IconButton size="s" icon={<UndoIcon />} label={words.backToPlace} onClick={back} />
        )}
        <IconButton
          size="s"
          icon={<MoveIcon />}
          label={words.moveCorner}
          onClick={() => setCorner(nextCorner)}
        />
        <IconButton
          size="s"
          icon={isLarge ? <ShrinkIcon /> : <ExpandIcon />}
          label={isLarge ? words.smaller : words.larger}
          onClick={() => setWidth(isLarge ? SMALL : LARGE)}
        />
        <IconButton
          size="s"
          icon={<CloseIcon />}
          label={words.close}
          onClick={() => {
            // Its place on the page gets the keyboard, with the button that starts it again
            Object.assign(store, { returns: true });
            shown.onClose?.();
            store.close();
          }}
        />
      </div>
      <div
        key={`content-${shown.name}`}
        className={s['content']}
        style={docked && shown.ratio !== undefined ? { aspectRatio: shown.ratio } : undefined}
      >
        <DockContext.Provider value={canDock ? dock : undefined}>
          {shown.content}
        </DockContext.Provider>
      </div>
    </section>
  );
}

/**
 * Shows what `useMiniWindow` gives it, for all that is in it. Once in the app, inside `UiProvider` and
 * around the pages, so that it stays while the pages change.
 */
export function MiniWindowHost({ corner = 'bottom-end', children }: MiniWindowHostProps) {
  const store = useMemo(createMiniWindowStore, []);
  return (
    <MiniWindowContext.Provider value={store}>
      {children}
      <Window store={store} first={corner} />
    </MiniWindowContext.Provider>
  );
}
