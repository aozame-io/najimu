/** What an area is told, and what its parts share. */
import type { Point } from './boxes';
import type { DragDrop, DragMove, DragPlace } from './move';
import type { DragWords } from './say';

/** Something that came from another window, and where it was let go: in a list, or on a `dropPlace`. */
export type DragReceived = { data: string } & (
  | { to: DragPlace; onto?: undefined }
  | ({ to?: undefined } & Pick<DragDrop, 'onto' | 'at'>)
);

/**
 * Items that go to other windows and come from them. The mouse then drags in the way of the browser,
 * which reaches those. A finger, the keys and a handle that is a button stay in this window.
 */
export type DragTransfer = {
  /** The kind of what is carried, in small letters: `application/x-myapp-tab`. Only the same is taken. */
  type: string;
  /** What another window has to know about these items, as a text: JSON, for example. */
  data: (ids: string[]) => string;
  /** Something from another window was let go here. It is not in your data yet. */
  onReceive?: ((received: DragReceived) => void) | undefined;
  /**
   * A drag is over that ended nowhere in this area: outside, in another window, or with Escape. The
   * event is the `dragend` of the browser. Its `dropEffect` does not say everywhere whether another
   * window took it: let that window tell, and take the items away only then.
   */
  onEnd?: ((event: DragEvent, ids: string[]) => void) | undefined;
  /** `Move to new window` was chosen in the menu. Left out, the menu does not offer it. */
  onNewWindow?: ((ids: string[]) => void) | undefined;
};

/** How large something is over a place, in px, and the element that it looks like, once there is one. */
export type DragPicture = { width: number; height: number; element: HTMLElement | undefined };

export type DragOptions = {
  /** Items come to another place in their list, or to another list. */
  onMove?: ((move: DragMove) => void) | undefined;
  /** Items come onto a `dropPlace`. */
  onDrop?: ((drop: DragDrop) => void) | undefined;
  /**
   * Something is over a `dropPlace` now, and where, as in `onDrop`. Undefined once it is no longer. For
   * a place that shows on the way what would come of it.
   */
  onOver?: ((drop: DragDrop | undefined) => void) | undefined;
  /**
   * An arrow key on something that is in a `dropPlace` and in no list: which way, -1 to 1. For a place
   * with a grid. Left out, the key takes it 10 px on, or 1 px with Shift, and `onDrop` hears of it.
   */
  onPush?: ((push: { ids: string[]; x: number; y: number }) => void) | undefined;
  /**
   * Whether these items, let go beside the `dropPlace` that they were in or over last, go to it all the
   * same. `at` can then be outside of it. `under` is what the pointer is over. Left out, they go back.
   */
  staysNear?: ((ids: string[], under: Element | null) => boolean) | undefined;
  /**
   * What an item is over a `dropPlace`, where it is not what the list shows of it: a card that adds a
   * widget. What is dragged turns into that there. Asked again after `onDrop`, it tells the element that
   * came of it, where the drag ends. Left out, an item looks the same everywhere.
   */
  picture?: ((id: string) => DragPicture | undefined) | undefined;
  /** The ids of the selected items: who drags one of them takes all along. */
  selected?: readonly string[] | undefined;
  /** Whether these items may go to the list or the place with this id. Left out, all may. */
  canDrop?: ((ids: string[], to: string) => boolean) | undefined;
  /**
   * What shows where it goes. With `room`, the others make way. With `line`, nothing moves before it
   * is let go: for tables and long texts.
   */
  look?: 'room' | 'line' | undefined;
  /** Lets items go to other windows and come from them. */
  transfer?: DragTransfer | undefined;
  /** What is said to screen readers after a move, in the language of the app. */
  words?: DragWords | undefined;
  /** Says it. Left out, the area does it itself. */
  say?: ((text: string) => void) | undefined;
  /** How long things take to their place, in ms. Left out, 180, and 0 for who asked for less motion. */
  duration?: (() => number) | undefined;
};

/** Where an item can go from here, for a menu that does the same as dragging. */
export type DragChoices = {
  previous: boolean;
  next: boolean;
  /** Whether the items stand beside each other: then `next` is not down. */
  inRows: boolean;
  /** The other lists and the places, by their labels. */
  others: { id: string; label: string }[];
  newWindow: boolean;
};
/** One step on, an end of the list, a window of its own, or the id of another list or a place. */
export type DragStep = 'previous' | 'next' | 'first' | 'last' | 'newWindow' | { to: string };

export type DragArea = {
  choices: (id: string) => DragChoices;
  /** Moves an item without a pointer. Returns whether there was somewhere to go. */
  move: (id: string, step: DragStep) => boolean;
  /** Takes everything away again. */
  stop: () => void;
};

export type Target = { list: HTMLElement; index: number } | { place: HTMLElement; at: Point };

/** What the parts of an area share. */
export type Shared = {
  root: HTMLElement;
  options: () => DragOptions;
  idsWith: (item: HTMLElement) => string[];
  /** The lists that an item may go to, its own among them. */
  listsFor: (item: HTMLElement, ids: readonly string[]) => HTMLElement[];
  allows: (ids: readonly string[], to: Element) => boolean;
  duration: () => number;
  /** Tells the app. Returns false where nothing would change. */
  commit: (item: HTMLElement, ids: string[], target: Target) => boolean;
};
