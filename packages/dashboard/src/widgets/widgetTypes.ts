/** What an app gives a `WidgetDashboard`, and what it gets back. */
import type { ReactNode } from '#jsx';

/** What a user has set in a widget, by the `key` of the field. */
export type WidgetSettings = Readonly<Record<string, string | number | boolean>>;

/** A widget that is on the dashboard. Plain data, to be saved as it is. */
export type WidgetPlace = {
  /** Its own name, for the same widget can be there twice. */
  id: string;
  /** Which one of the `widgets` it is. */
  widget: string;
  /** The column it starts in, from 1. Without it and `row`, it gets the first room there is. */
  column?: number;
  /** The row it starts in, from 1. */
  row?: number;
  /** How many columns it takes. Left out, as many as the widget has at first. */
  width?: number;
  /** How many rows it takes. */
  height?: number;
  /** The title that the user gave it. Left out, that of the widget. */
  title?: string;
  settings?: WidgetSettings;
  /** What its `editor` keeps beside the `settings`: lists and objects too, as long as they can be written as JSON. */
  data?: unknown;
};

/** How large a widget is, in columns and rows. */
export type WidgetSize = { width?: number; height?: number };

type Asked = {
  /** Under this name it is in `settings`. */
  key: string;
  label: string;
  hint?: string;
};
/** Something that the user can set in a widget: one control in the panel beside the dashboard. */
export type WidgetField =
  | (Asked & { type: 'text'; initial?: string })
  | (Asked & { type: 'number'; initial?: number; min?: number; max?: number; step?: number })
  | (Asked & { type: 'switch'; initial?: boolean })
  | (Asked & {
      type: 'select';
      options: readonly { value: string; label: string }[];
      /** Left out, the first of the `options`. */
      initial?: string;
    });

export type WidgetDraw = {
  /** Which one on the dashboard it is. One that is still in the list has none. */
  id?: string;
  /** What the user has set, and else what the `fields` have at first. */
  settings: WidgetSettings;
  /** What the `editor` has kept, and else the `data` of the widget. It was saved, so check what is in it. */
  data?: unknown;
  /** The title that it has now. */
  title: string;
  /** Where it is drawn: on the dashboard, over the whole page (`enlargeable`), or as the small picture of itself in the list. */
  place: 'board' | 'large' | 'list';
};

/** What an `editor` of your own gets. */
export type WidgetEdit = {
  /** Which one on the dashboard it is. */
  id: string;
  settings: WidgetSettings;
  /** What the widget keeps beside its `settings`, such as a list. */
  data?: unknown;
  /** Both at once. Without `data`, that stays as it is. */
  onChange: (settings: WidgetSettings, data?: unknown) => void;
};

/** One of the widgets that an app has. */
export type DashboardWidget = {
  /** What it shows: its heading, and its name in the list. */
  title: string;
  /** A few words on it, in the list. */
  description?: string;
  /** Where it belongs in the list: those of a group are together, below its name. */
  group?: string;
  /** For what says its title itself, such as a `Stat`: the title shows only while `editing`. */
  titleHidden?: boolean;
  /** Its picture in the list. Left out, it is drawn there itself, small. */
  picture?: ReactNode;
  /** How large it is when it is added, in cells. */
  width?: number;
  /** How high it is when it is added, in cells. */
  height?: number;
  /** The least it can be. */
  minSize?: WidgetSize;
  /** The most it can be. The same as `minSize`, and it stays as it is. */
  maxSize?: WidgetSize;
  /** For what is longer on some days, such as a table: it gets as high as what is in it, up to `maxSize`, and those below make way. Only while it is shown: `editing`, it is as high as the user made it. */
  grows?: boolean;
  /** What the user can set in it, beside its title. */
  fields?: readonly WidgetField[];
  /** More to set than `fields` can ask for: controls of your own, below them. */
  editor?: (edit: WidgetEdit) => ReactNode;
  /** The `data` that it has at first: what the `editor` starts from, when that is more than `settings` can hold. */
  data?: unknown;
  /** What it shows. */
  draw: (now: WidgetDraw) => ReactNode;
};

/** The grid of a dashboard, in px. The sides of every widget are on its lines. */
export type WidgetCells = {
  /** How far it is from one column to the next, at least. The wider the dashboard, the more there are. Left out, 16. */
  width?: number;
  /** How far it is from one row to the next. Left out, 16. */
  height?: number;
};

export type WidgetDashboardProps = {
  /** What is on it, for screen readers. */
  label: string;
  /** Every widget that the app has, by its name. While `editing` they are in a list at the side. */
  widgets: Readonly<Record<string, DashboardWidget>>;
  /** Those that are on the dashboard. Save it, and hand it back the next time. */
  items: readonly WidgetPlace[];
  /** Called with all that are on it after the user changed something. */
  onChange?: (items: WidgetPlace[]) => void;
  /** Whether the user can add, move, resize, set and remove widgets now. */
  editing?: boolean;
  /** The cells that places and sizes count in. */
  cells?: WidgetCells;
  /** At the end of the line of its title, while it is not edited: a `Menu`, a `Link`. */
  actions?: (item: WidgetPlace) => ReactNode;
  /** A button at each widget that shows it over the whole page, while it is not edited. */
  enlargeable?: boolean;
  /** The level of the titles. */
  level?: 2 | 3 | 4;
  /** Instead of the widgets when there are none: an `Empty` that says how to add one. */
  empty?: ReactNode;
  /** A name under which the browser keeps how wide the panels at the sides are. */
  remember?: string;
};
