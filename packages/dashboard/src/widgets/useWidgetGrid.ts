/** What the user does to the widgets of a `WidgetDashboard`, with the pointer, the keys and the panels. */
import { wordsOf } from '#core/internal';
import { useRef, useState } from '#jsx';
import { type DragDrop, enDrag, useDragArea } from '#ui/internal';

import { enDashboard } from '../panels/wordsDashboard';
import {
  cellAt,
  gridOf,
  isRtl,
  pitchOf,
  useCellGlide,
  useGlide,
  useWidth,
  widgetOf,
  widgetsOf,
  type ElementRef,
} from './gridOnPage';
import { nameIn, useNewWidget } from './newWidget';
import { useArrival } from './useArrival';
import { useFlowed } from './useFlowed';
import { useSizing, type Edge, type Pointer } from './useSizing';
import { settled, useGrowing } from './widgetFit';
import {
  arrange,
  extentOf,
  fitting,
  isPhone,
  LAST,
  limitsOf,
  nameFor,
  roomFrom,
  shownIn,
  type Limits,
  type Size,
  type Spot,
} from './widgetGrid';
import { grown, limitsAt, placed } from './widgetSwap';
import type { DashboardWidget, WidgetDashboardProps, WidgetPlace } from './widgetTypes';
import { knownOf, sizedOf } from './widgetValues';

const useWords = /* @__PURE__ */ wordsOf(enDashboard, enDrag);

const keyOf = (spots: readonly Spot[]): string =>
  JSON.stringify(spots.map(({ id, column, row }) => [id, column, row]));

/** One that is on the dashboard: what was saved, what the app says of it, and where it is. */
export type OnGrid = { place: WidgetPlace; widget: DashboardWidget; title: string; spot: Spot };

type Given = Pick<WidgetDashboardProps, 'widgets' | 'items'> & {
  /** `follows`: it only makes room for what was just changed. */
  onChange: (items: WidgetPlace[], follows: boolean) => void;
  /** One more is there, on a dashboard this wide. */
  onAdded: (width: number | undefined) => void;
  cell: Size;
  isEditing: boolean;
};

export function useWidgetGrid(rootRef: ElementRef, given: Given) {
  const { widgets, items, onChange, onAdded, cell, isEditing } = given;
  const words = useWords();
  const width = useWidth(rootRef);
  const widgetWith = (name: string): DashboardWidget | undefined =>
    Object.hasOwn(widgets, name) ? widgets[name] : undefined;
  const known = knownOf(items, widgetWith);
  const sized = sizedOf(known, cell);
  const extent = extentOf(sized);
  // As many as there are without the panels: else what is added beside one would leave the end empty
  const shown = shownIn(width, extent, cell, isEditing);
  const { columns } = shown;
  const spots = arrange(sized, Math.max(columns, extent));
  const isLong = (id: string): boolean => !isEditing && known.get(id)?.widget.grows === true;
  const flowing = useFlowed(rootRef, spots, shown, cell, limitsFor, isLong);

  const news = useNewWidget(rootRef, { columns, cell }, widgetWith);
  const { calledRef, widgetIn, sizeIn, picture } = news;
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [dragged, setDragged] = useState<Spot | undefined>(undefined);
  const { mark: markGlide, beforeRef } = useGlide(rootRef);
  const { sizing, start } = useSizing(rootRef, { columns, cell }, markGlide);

  /** With what the pointer does right now. */
  const seen = (): Spot[] => {
    if (dragged !== undefined) return placed(spots, dragged, { columns, by: 'pointer' });
    return sizing ? grown(spots, sizing.spot) : flowing;
  };
  const seenSpots = seen();
  useCellGlide(rootRef, beforeRef, keyOf(seenSpots));

  const key = keyOf(spots);
  const { arrived, focusOn, show } = useArrival(rootRef, key);

  /** Tells the app where all of them are, and what else changed of them. */
  const tell = (
    next: readonly Spot[],
    changed: ReadonlyMap<string, WidgetPlace>,
    follows = false,
  ): void => {
    markGlide();
    onChange(
      next.flatMap((spot) => {
        const place = changed.get(spot.id) ?? known.get(spot.id)?.place;
        return place === undefined ? [] : [{ ...place, ...spot }];
      }),
      follows,
    );
  };
  const NONE: ReadonlyMap<string, WidgetPlace> = new Map();
  const grows = useGrowing(rootRef, (id, px) => {
    const [spot, one] = [spots.find((other) => other.id === id), known.get(id)];
    if (spot === undefined || one === undefined) return;
    const most = limitsOf(one.widget, cell).max.height;
    const height = Math.min(most, spot.height + Math.ceil(px / cell.height));
    if (height > spot.height) tell(grown(spots, { ...spot, height }), NONE, true);
  });
  const titleOf = (id: string): string => {
    const one = known.get(id);
    return one?.place.title ?? one?.widget.title ?? '';
  };
  const sayPlace = (title: string, { column, row }: Spot): string =>
    words.placed(title, column, row);

  /** The widget in the place where a drag is: the new one has no name yet. */
  const spotFor = ({ ids: [id = ''], at }: DragDrop): Spot | undefined => {
    const grid = gridOf(rootRef.current);
    if (grid === undefined) return undefined;
    const from = spots.find((one) => one.id === id);
    const widget = widgetIn(id);
    const size = from ?? (widget && sizeIn(widget));
    if (size === undefined) return undefined;
    const pitch = pitchOf(grid, columns, cell);
    // From the right, the corner that counts is the one at the other side
    const taken = widgetOf(rootRef.current, id)?.offsetWidth ?? size.width * pitch.width;
    const x = isRtl(grid) ? grid.getBoundingClientRect().width - at.x - taken : at.x;
    const bounds = {
      columns,
      rows: Math.round((grid.getBoundingClientRect().height + pitch.gap.height) / pitch.height),
    };
    const spot = cellAt({ x, y: at.y }, size, bounds, pitch, from);
    return { id, width: size.width, height: size.height, ...spot };
  };
  const droppedRef = useRef('');
  const lastRef = useRef('');
  const put = (place: Omit<WidgetPlace, 'id'>, spot: Omit<Spot, 'id'>): string => {
    const id = nameFor(place.widget, items);
    grows(id);
    calledRef.current = id;
    onAdded(width);
    const next = placed(spots, { ...spot, id }, { columns, by: 'pointer' });
    tell(next, new Map([[id, { ...place, id }]]));
    return id;
  };
  const { said, say } = useDragArea(rootRef, {
    words: { ...words, movedOnto: (title) => droppedRef.current || title },
    onOver: (drop) => {
      const spot = drop && spotFor(drop);
      const now = spot === undefined ? '' : keyOf([spot]);
      if (now === lastRef.current) return;
      lastRef.current = now;
      if (spot !== undefined) calledRef.current = undefined;
      markGlide();
      setDragged(spot);
    },
    onDrop: (drop) => {
      const spot = spotFor(drop);
      if (spot === undefined) return;
      const name = nameIn(spot.id);
      const title = widgetIn(spot.id)?.title ?? titleOf(spot.id);
      const next = placed(spots, spot, { columns, by: 'pointer' });
      droppedRef.current = sayPlace(title, next.find((one) => one.id === spot.id) ?? spot);
      if (name !== undefined) put({ widget: name }, spot);
      else if (keyOf(next) !== key) tell(next, NONE);
    },
    // Let go a little beside the dashboard, it goes to the edge there. A new one can be put back
    staysNear: ([id = ''], under) =>
      nameIn(id) === undefined || under?.closest('[data-widget-list]') === null,
    picture,
    onPush: ({ ids: [id = ''], x, y }) =>
      change(id, (spot) => ({
        ...spot,
        column: spot.column + ahead(x),
        row: spot.row + y,
      })),
  });

  /** To the right is back, where the page goes from right to left. */
  function ahead(x: number): number {
    return isRtl(gridOf(rootRef.current)) ? -x : x;
  }
  /** Its corner, by so many cells to the right and down. */
  const pull = (id: string, x: number, y: number): void =>
    change(id, (now) => ({ ...now, width: now.width + ahead(x), height: now.height + y }));
  /** To another place, or another size. What would leave the grid stays at its edge. */
  function change(id: string, to: (spot: Spot) => Spot): void {
    const from = spots.find((one) => one.id === id);
    const limits = limitsFor(id);
    if (from === undefined || limits === undefined) return;
    const next = to(from);
    const asked = fitting(next, limits);
    const size = settled(rootRef.current, from, asked, { columns, cell, limits });
    const spot: Spot = {
      id,
      ...size,
      column: Math.max(1, Math.min(columns + 1 - size.width, Math.round(next.column) || 1)),
      row: Math.max(1, Math.min(LAST.row, Math.round(next.row) || 1)),
    };
    const isMoved = spot.column !== from.column || spot.row !== from.row;
    if (!isMoved && size.width === from.width && size.height === from.height) {
      if (next.width < from.width || next.height < from.height) say(words.smallest(titleOf(id)));
      return;
    }
    const after = isMoved ? placed(spots, spot, { columns, by: 'keys' }) : grown(spots, spot);
    commit(after, after.find((one) => one.id === id) ?? spot, isMoved);
  }
  function commit(next: readonly Spot[], spot: Spot, isMoved: boolean): void {
    tell(next, NONE);
    const title = titleOf(spot.id);
    say(isMoved ? sayPlace(title, spot) : words.resized(title, spot.width, spot.height));
  }
  /** On the grid it grows to the edge, and no further. */
  function limitsFor(id: string): Limits | undefined {
    const [one, spot] = [known.get(id), spots.find((other) => other.id === id)];
    if (one === undefined || spot === undefined) return undefined;
    const { min, max } = limitsOf(one.widget, cell);
    return { min, max: { ...max, width: Math.max(min.width, Math.min(max.width, columns)) } };
  }

  const add = (name: string): void => {
    const widget = widgetWith(name);
    if (widget === undefined) return;
    const size = sizeIn(widget);
    const free = roomFrom({ column: 1, row: 1 }, size, spots, columns);
    show(put({ widget: name }, { ...size, ...free }), isPhone(width));
    say(words.added(widget.title));
  };
  /** One more with the same settings, in the first room from there on. It is the one that is edited then. */
  const copy = (id: string): void => {
    const [one, spot] = [known.get(id), spots.find((other) => other.id === id)];
    if (one === undefined || spot === undefined) return;
    const copied = put(one.place, { ...spot, ...roomFrom(spot, spot, spots, columns) });
    setPicked(copied);
    show(copied, true);
    say(words.added(titleOf(id)));
  };
  const remove = (id: string): void => {
    const all = widgetsOf(rootRef.current).map((el) => el.dataset['widget'] ?? '');
    const at = all.indexOf(id);
    focusOn(all[at + 1] ?? all[at - 1] ?? '');
    say(words.removed(titleOf(id)));
    if (picked === id) setPicked(undefined);
    const rest = spots.filter((one) => one.id !== id);
    tell(rest, NONE);
  };
  /** Its title and what is set in it. */
  const set = (place: WidgetPlace): void => {
    grows(place.id);
    tell(spots, new Map([[place.id, place]]));
  };
  const startResize = (e: Pointer, id: string, edge: Edge): void => {
    const [spot, limits] = [spots.find((one) => one.id === id), limitsFor(id)];
    if (spot === undefined || limits === undefined) return;
    start(e, {
      edge,
      spot,
      limits: limitsAt(limits, spot, edge, { spots, columns }),
      onSize: (now) => commit(grown(spots, now.spot), now.spot, false),
    });
  };

  const onGrid = seenSpots.flatMap((spot): OnGrid[] => {
    const one = known.get(spot.id);
    return one === undefined ? [] : [{ ...one, title: titleOf(spot.id), spot }];
  });
  return {
    width,
    shown,
    seenSpots,
    onGrid,
    dragged,
    /** The widget that a card from the list is about to be. */
    coming: dragged && widgetIn(dragged.id),
    sizing,
    said,
    say,
    markGlide,
    picked: isEditing && picked !== undefined && known.has(picked) ? picked : undefined,
    pick: setPicked,
    limitsFor,
    change,
    pull,
    arrived,
    add,
    copy,
    remove,
    set,
    startResize,
  };
}

export type WidgetGridState = ReturnType<typeof useWidgetGrid>;
