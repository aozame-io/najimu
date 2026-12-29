# Upgrading

What an app has to change when it takes a new version, and what it gets. A version that is not listed needs no change.

## New in 0.2.0

This version is out as an alpha: `bun add @najimu/ui@alpha`. Without `@alpha` you still get 0.1.4. Put `@alpha` on every `@najimu` package of
your app, so that they have the same version.

This version makes the props safer and gives every control of a form the names that HTML has. TypeScript shows most of the places to
change. Those that it cannot show are marked with **no error**.

### Props to rewrite

| Before                                                                                                   | After                                                                   | Why                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `<SegmentedControl selected={x} onSelect={f}>`                                                           | `<SegmentedControl value={x} onChange={f}>`                             | What a form sends has the names of HTML                                              |
| `<ListBox selected={x} onSelect={f}>`                                                                    | `<ListBox value={x} onChange={f}>`                                      | The same                                                                             |
| `<Switch onChange={(e) => f(e.currentTarget.checked)}>`                                                  | `<Switch onChange={f}>`                                                 | It gets `true` or `false`, as from `Choice`                                          |
| `<TimeSelect onChange={(e) => f(e.currentTarget.value)}>`                                                | `<TimeSelect onChange={f}>`                                             | It gets the time, or `undefined`, as from `TimeField`                                |
| `<TimeSelect ref={r}>`                                                                                   | Give it an `id`                                                         | It is no plain list of the browser any more: it keeps its value and resets by itself |
| `<TextField type="checkbox">`, `radio`, `range`, `color`, `submit`, `button`, `reset`, `image`, `hidden` | `Choice`, `Slider`, `ColorPicker`, `Button`; for `hidden`, an `<input>` | They had the look of a text field, and no use                                        |

### Props that can no longer be written

They have no effect either when they come past the types, as `{...settings}` out of data can.

| Before                                                                                                     | After                                                                                    | Why                                                                          |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `srcDoc`                                              | Write `children`. For text from a user `Markdown`, for a page of HTML `<Frame html={…}>` | A script in the text would run as your app                                   |
| `href="javascript:…"`, also in `action` and `formAction`                                                   | `onClick` of a `Button`                                                                  | The same. A link with such an address has none now                           |
| `onclick="…"`, a handler as a string                                                                       | `onClick={f}`                                                                            | The same                                                                     |
| `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>` for `html` or a page of your own (**no error**) | `sandbox={false}` for a page that you trust, or leave `allow-same-origin` out            | With both, the page can take the sandbox off. `allow-same-origin` is dropped |

### The colors are ink {#the-colors-are-ink}

There is **no error** for this. Where your app sets no `accent`, the main color is ink instead of indigo: near black in the light theme, near white in
the dark one. Primary buttons, links, what is selected, switches, the focus line, and charts and maps with one color change with it. The grays are a little
warmer, and the colors of success, warning and failure are calmer. The eight colors of charts with several series stay as they were.

An app that sets an `accent` keeps it, and only its grays and its status colors change. Look once at where your app shows something by the main color alone,
such as a mark in your own CSS with `--najimu-accent`: ink beside text does not stand out.

To keep what it was, give `UiProvider` the colors of before. The accent alone is enough if you like the new grays:

```tsx file=src/ColorsOfBefore.tsx
import { Button, UiProvider, type Tokens } from '@najimu/ui/react';

const before: Tokens = {
  accent: { light: '#5b5bd6', dark: '#8f8ff0' },
  bg: { light: '#f6f7f9', dark: '#15171b' },
  surface: { light: '#ffffff', dark: '#1c1f24' },
  surfaceHover: { light: '#f0f2f5', dark: '#2c2f35' },
  border: { light: '#e3e6ea', dark: '#3a3f48' },
  inputBorder: '#7f8691',
  text: { light: '#1d2330', dark: '#e6e8eb' },
  textMuted: { light: '#4c525b', dark: '#bbc0c8' },
  danger: { light: '#991e3b', dark: '#ff93a9' },
  success: { light: '#075d36', dark: '#7fd4a0' },
  warning: { light: '#724a00', dark: '#f2b26b' },
};

export default function ColorsOfBefore() {
  return (
    <UiProvider tokens={before}>
      <Button tone="primary">Save</Button>
    </UiProvider>
  );
}
```

### Types that got wider

This concerns only code that reads the types, such as a component of your own that takes `ColorPickerProps`. TypeScript shows it.

- `value` and `onChange` can be left out of the controls that are listed in [What is new](#what-is-new), so in their types both can be `undefined`. The
  same goes for `value` and `max` of `Progress`, and for `max` of `ProgressCircle` and `Meter`
- `ratio` of `Image`, `Gallery`, `Video`, `Frame`, `AspectRatio` and the small window is a number or a text such as `'16 / 9'`

### What behaves in another way

There is **no error** for these.

- The pages at the side of an `AppLayout` can be put away without asking for it: the button of the menu is in a wide window too. An `AppLayout` with only `nav`
  gets a bar for it. `navCollapsible={false}` brings back what it was. Pages without a script look the same as before
- The pages at the side of an `AppLayout` stay in the window while the content scrolls, and scroll by themselves
- With `navResizable` the edge also closes the pages: Home goes to 0 and not to 180px. Folded to icons (`rail`) they have the edge too. With `navCollapsible={false}` it is as before
- `ConfirmDialog` closes at the press when nothing is under way, also when `busy={false}` is written. Set `busy` to `true` in `onConfirm`, before
  you wait for anything. Before, writing `busy` at all kept it open
- `RichSelect` and `TreeSelect` with `required` and nothing chosen stop the form, as all others do
- A `SegmentedControl` without `name` is not sent. Before, it was sent under a name nobody had given
- The reset of a form brings back what a control began with, where the app does not hold the value
- `MiniWindow` follows its place with the CSS of the browser only, which Chrome 125, Firefox 147 and Safari 26 have
- A press on the arrow of a row in `TreeSelect` only opens and closes that row. Before, it chose the row too

### What is new

- `value`, `defaultValue` and `onChange` can all be left out of `RichSelect`, `TreeSelect`, `ComboBox`, `MultiSelect`, `ListBox`, `Slider`, `RangeSlider`,
  `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `MonthSelect`, `TimeSelect`, `SegmentedControl`, `ColorPicker`, `ColorGroup` and `ColorPopover`: with a `name` they work
  in a form without any state. See [Forms](./forms.md#values)
- `Dialog`, `ConfirmDialog`, `Drawer` and `CommandPalette` take `open` and `onClose`, and need no `id` then. `ConfirmDialog` has `onCancel`
- `ToolButton` has `opens` and `closes`, as `Button`
- `FormField` takes `required` without a word: it is said in the language of the page
- `Progress` without `value` shows that something goes on. `max` is 1 when it is left out, also in `ProgressCircle` and `Meter`
- `SegmentedControl` has `disabled`
- `StageLayout` puts a chat or anything else beside a video or a call, and has a theater view. See [Pictures and video](./components/media.md#a-video-with-a-chat-beside-it)
- `ChatMessages` has `compact`, for a busy chat beside a video
- The small window of `MiniWindowHost` can be dragged wider at its edge, and a `Video` in it has a button that sends it to the corner. `useMiniWindow().dock()` does the same
- `SearchField` calls the `onKeyDown` of the app, which it left out before
- `MenuItem` has `href` for a link, `tone="danger"` and `disabled`. See [Menus](./components/overlays.md#a-list-of-actions)
- The content of a `Popover` can be a function that gets what closes it
- `CommandPalette` has `onSearch`, to find things on a server
- A toast can have an `id`, a `title` and `busy`: the next one with the same `id` takes its place. `Notice` has `busy` too
- `DataTable` has a last row (`total` on a column), rows that open (`details`) and columns that can be hidden (`hideable`). See [Data](./components/data.md#totals-details-and-hidden-columns)
- `FormField` counts the characters with `limit`, and `TextArea` grows with its text (`grows`). See [Forms](./forms.md#how-long-a-text-may-be)
- `ComboBox` and `MultiSelect` add what is not in the list with `onCreate`, and `MultiSelect` has `max`. See [Choosing](./components/choosing.md#words-that-are-not-in-the-list-yet)
- `DropZone` has `maxFileSize` and `maxFiles`, and `onRefuse` gets the reasons. See [Files](./components/text-fields.md#files)
- `FilterBar` narrows any list, and `SearchBox` suggests what to search for. See [Data](./components/data.md#searching-and-filtering)
- `DateTimePicker` is a day with a time. Calendars go far with `jumps`, and tell which month shows with `onMonthChange`. See [Dates](./components/dates.md#a-day-with-a-time)
- `Steps` have a `description`, an `error` and a way back, and the items of `NavList` and `BottomNav` a `count`. See [Navigation](./components/navigation.md#steps)
- A `MonthSelect` is empty when the app takes its value away
- In Safari, pressing a part of `DateField`, `TimeField` or a date picker selects its digits, as in other browsers. Before, what was typed then went between the old digits
- `Gallery` and `Carousel` stop at the right picture in Safari when they are told to go on while they still move
- `@najimu/chat` has the screens of a video call: `VideoCall`, `CallLobby`, `IncomingCall`, and `useCallMedia` for the camera and the
  microphone. See [Video calls](./components/calls.md)
- A new package, `@najimu/organization`, has the parts to manage an organization: members, invitations, permissions, teams. See [Organizations](./components/organizations.md)
- `@najimu/organization` has `OrgEditor`, which puts departments and their people in order, and `OrgSelect`, a field for a person, a department or a title. See [Organizations](./components/organizations.md#departments-and-their-people)
- `@najimu/charts` has the charts of a monitoring screen: `TimeSeriesChart`, `Gauge`, `Histogram`, `StateTimeline`, `HostMap`, `ServiceMap`, `FlameGraph`, `Candlestick`, `Treemap`,
  `Funnel` and `Sankey`. See [Charts](./charts.md#numbers-that-are-watched)
- `BarChart` stacks shares of 100% with `stacked="share"`, and `rowColors` of a series says what its colors mean. `BarChart`, `LineChart` and `DonutChart` have
  `onOpen` for a press
- `@najimu/dashboard` has the parts around them: `TimeRangePicker`, `RefreshButton`, `QueryField`, `LogView`, `TraceView`, `AlertList` and `ServiceGoal`. See [Dashboards](./components/dashboards.md#the-time-that-all-of-it-shows)
- A widget of a `Dashboard` opens over the whole page with `enlargeable`, and has a `description`. `DataGrid` has `onSort` and `onAdd`, the columns of a `Board`
  have `actions` and a `footer`, and an event of a `Schedule` has a `place`
- `@najimu/icons` has a hand, a phone that hangs up, a camera that is off, and a shared screen
- A page that carries its CSS in itself can take only the styles of the charts on it, such as `@najimu/charts/styles/barChart.css`. See [Charts](./charts.md#only-the-styles-of-some-charts)
- Escape puts the numbers away in `StateTimeline`, `Treemap` and `Sankey` too
- The arrow of a `Select` no longer disappears in the high contrast mode of the system
- A gallery and a carousel no longer stop halfway when they are pressed quickly
- Saving a page with long code as a picture no longer freezes it
- The focus goes back to where it was also when the app takes an open `Dialog`, `ConfirmDialog`, `Drawer` or `FilePreview` off the page, such as in `onCancel`
- `useDevice` says whether the page is on a phone, a tablet or a computer, and its system, whatever the width of the window. `deviceOf` does the same without a framework and on a
  server. See [Phones and tablets](./phones.md#a-phone-a-tablet-or-a-computer)
- `Sidebar` puts a name, a search and a footer around the pages of an app. `NavList` has headings (`section`), folders, `collapsible`, `mark` and `actions`. See
  [Navigation](./components/navigation.md#a-sidebar)
- `AppLayout` keeps the width of its sides, and whether they are open, with `remember`, so an app needs no code of its own for it. It has `navOpen` and `onNavOpenChange`, and
  `navNarrow="side"` leaves the pages at the side of a narrow window of a computer. See [Layout](./components/layout.md#a-side-panel-at-the-end)
- Pressing the edge of a side of an `AppLayout` no longer scrolls the page

## New in 0.1.4

Nothing to rewrite. One thing looks different: a chart or a map with one color takes the `accent` of your theme. `color: 1` on the series brings the old one back.

What is new:

- `UiProvider tokens` takes `headingSize`, `fontWeight`, `fontWeightBold`, `space`, `shadow`, `shadowSmall` and `chartColors`. See [Theming](./theming.md)
- `BarChart` colors single bars with `rowColor`, `BarList` takes `null` and a `note`, and `ScatterChart` has `onOpen` for a press. See [Charts](./charts.md)
- `EventTimeline` puts `periods` that do not overlap into one column
