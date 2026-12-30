/** What is set in a widget. */
import type { DashboardWidget, WidgetField, WidgetPlace, WidgetSettings } from './widgetTypes';

export type WidgetValue = WidgetSettings[string];

const initialOf = (field: WidgetField): WidgetValue | undefined =>
  field.type === 'select' ? (field.initial ?? field.options[0]?.value) : field.initial;

/** What a widget is drawn with: what the user has set, and else what its fields have at first. */
export function settingsOf(widget: DashboardWidget, set: WidgetSettings = {}): WidgetSettings {
  const initial = (widget.fields ?? []).flatMap((field) => {
    const value = initialOf(field);
    return value === undefined ? [] : [[field.key, value] as const];
  });
  return { ...Object.fromEntries(initial), ...set };
}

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
