import { createContext, useContext, useEffect, useState, type ReactNode } from '#jsx';

export type MiniWindowContent = {
  /** Which content it is: `talk-42`. A slot with the same name is its place on the page. */
  name: string;
  /** What it is called, for screen readers and on the small window: the title of the video. */
  title: string;
  /** What plays: a video, a player, a call. It is drawn once and stays while the pages change. */
  content: ReactNode;
  /** The shape of the small window, as `16 / 9`. Left out, it is as tall as the content. */
  ratio?: number | string | undefined;
  /** Called by "Back to its place" when its page is not open: go to that page. */
  onReturn?: (() => void) | undefined;
  /** Called when the person closes the small window. */
  onClose?: (() => void) | undefined;
};

export type MiniWindowCorner = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export type MiniWindowState = {
  /** What is shown now. */
  shown: MiniWindowContent | undefined;
  /** True while it is in the corner, false while it is at its place on the page. */
  docked: boolean;
  /** Puts it in the corner although its place is on the screen, until the person brings it back. */
  dock: () => void;
  /** Shows the content. With the name of what is shown, it only brings the content up to date. */
  show: (content: MiniWindowContent) => void;
  /** Takes it away. */
  close: () => void;
};

type Snapshot = {
  shown: MiniWindowContent | undefined;
  /** The slot on the page now, and whose place it is. */
  placed: { name: string; slot: HTMLElement } | undefined;
  docked: boolean;
  /** It was sent to the corner, so it stays there although its place is on the screen. */
  isAway: boolean;
};

export type MiniWindowStore = {
  get: () => Snapshot;
  /** Calls back after each change, until what it returns is called. */
  subscribe: (changed: () => void) => () => void;
  show: (content: MiniWindowContent) => void;
  close: () => void;
  place: (name: string, slot: HTMLElement | undefined) => void;
  setDocked: (docked: boolean) => void;
  dock: () => void;
  /** Lets it sit at its place again. */
  undock: () => void;
  /** The window itself, for moving the focus to it. */
  box: HTMLElement | null;
  /** It was closed with its button: the place of its content takes the focus. */
  returns: boolean;
};

/**
 * What is shown and where, kept outside the components. The host never draws again, so the pages inside it
 * are not drawn again when the window changes: only the window, the slots and what calls `useMiniWindow`.
 */
export function createMiniWindowStore(): MiniWindowStore {
  let now: Snapshot = { shown: undefined, placed: undefined, docked: false, isAway: false };
  const listeners = new Set<() => void>();
  const set = (next: Partial<Snapshot>): void => {
    now = { ...now, ...next };
    listeners.forEach((changed) => {
      changed();
    });
  };
  return {
    box: null,
    returns: false,
    get: () => now,
    subscribe: (changed) => {
      listeners.add(changed);
      return () => void listeners.delete(changed);
    },
    show: (content) =>
      set({ shown: content, isAway: now.isAway && now.shown?.name === content.name }),
    close: () => set({ shown: undefined, docked: false, isAway: false }),
    place: (name, slot) => {
      if (slot !== undefined) set({ placed: { name, slot } });
      else if (now.placed?.name === name) set({ placed: undefined, isAway: false });
    },
    setDocked: (docked) => {
      if (docked !== now.docked) set({ docked });
    },
    dock: () => {
      if (now.shown !== undefined) set({ isAway: true });
    },
    undock: () => set({ isAway: false }),
  };
}

export const MiniWindowContext = /* @__PURE__ */ createContext<MiniWindowStore | undefined>(
  undefined,
);

/** For what is shown in the window: how to go to the corner, while it is at its place on the page. */
export const DockContext = /* @__PURE__ */ createContext<(() => void) | undefined>(undefined);

export function useMiniWindowStore(): MiniWindowStore {
  const store = useContext(MiniWindowContext);
  if (store === undefined) throw new Error('useMiniWindow needs <MiniWindowHost> around the app');
  return store;
}

/** What the store holds now, drawn again when it changes. */
export function useSnapshot(store: MiniWindowStore): Snapshot {
  const [snapshot, setSnapshot] = useState(store.get);
  useEffect(() => {
    const read = (): void => setSnapshot(store.get());
    read();
    return store.subscribe(read);
  }, [store]);
  return snapshot;
}

/** Shows something that keeps playing in a corner while the pages change. It needs a `MiniWindowHost` around it. */
export function useMiniWindow(): MiniWindowState {
  const store = useMiniWindowStore();
  const { shown, docked } = useSnapshot(store);
  return { shown, docked, dock: store.dock, show: store.show, close: store.close };
}

const CORNERS: readonly MiniWindowCorner[] = ['bottom-end', 'bottom-start', 'top-start', 'top-end'];

/** The corner after this one, going around. */
export function nextCorner(corner: MiniWindowCorner): MiniWindowCorner {
  return CORNERS[(CORNERS.indexOf(corner) + 1) % CORNERS.length] ?? 'bottom-end';
}

/** The corner nearest to a point of the window, with `rtl` for a page written from the right. */
export function cornerAt(
  point: { x: number; y: number },
  size: { width: number; height: number },
  rtl: boolean,
): MiniWindowCorner {
  const left = point.x < size.width / 2;
  const block = point.y < size.height / 2 ? 'top' : 'bottom';
  return `${block}-${left === rtl ? 'end' : 'start'}`;
}
