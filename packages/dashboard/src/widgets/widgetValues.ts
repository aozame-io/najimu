/** What is set in a widget. */
import { sizeOf, type Size } from './widgetGrid';
import type {
  DashboardWidget,
  WidgetDraw,
  WidgetField,
  WidgetPlace,
  WidgetSettings,
} from './widgetTypes';

export type WidgetValue = WidgetSettings[string];

const initialOf = (field: WidgetField): WidgetValue | undefined =>
  field.type === 'select' ? (field.initial ?? field.options[0]?.value) : field.initial;

/** What a widget is drawn with: what the user has set, and else what its fields have at first. */
function settingsOf(widget: DashboardWidget, set: WidgetSettings = {}): WidgetSettings {
  const initial = (widget.fields ?? []).flatMap((field) => {
    const value = initialOf(field);
    return value === undefined ? [] : [[field.key, value] as const];
  });
  return { ...Object.fromEntries(initial), ...set };
}

/** All that a widget is drawn and edited with. One that is still in the list was not saved yet. */
export const drawnWith = (
  widget: DashboardWidget,
  title: string,
  place: WidgetDraw['place'],
  saved?: WidgetPlace,
): WidgetDraw => {
  const data = saved?.data ?? widget.data;
  return {
    title,
    place,
    settings: settingsOf(widget, saved?.settings),
    ...(data !== undefined && { data }),
    ...(saved !== undefined && { id: saved.id }),
  };
};

/** What was saved, with its widget, by its id. One that the app no longer has is left out. */
export const knownOf = (
  items: readonly WidgetPlace[],
  widgetWith: (name: string) => DashboardWidget | undefined,
): ReadonlyMap<string, { place: WidgetPlace; widget: DashboardWidget }> =>
  new Map(
    items.flatMap((place) => {
      const widget = widgetWith(place.widget);
      return widget === undefined ? [] : [[place.id, { place, widget }] as const];
    }),
  );

/** Where each was saved, and how large it is. */
export const sizedOf = (known: ReturnType<typeof knownOf>, cell: Size) =>
  [...known.values()].map(({ place, widget }) => {
    const { width, height } = sizeOf(widget, place, cell);
    return { id: place.id, column: place.column, row: place.row, width, height };
  });
