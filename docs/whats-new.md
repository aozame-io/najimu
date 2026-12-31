# What's new

What each version adds, the newest first. What your app has to change for a new version is in [Upgrading](./upgrading.md). Every change is
in the [releases on GitHub](https://github.com/aozame-io/najimu/releases).

```sh
bun add @najimu/ui   # 0.2.1
```

All `@najimu` packages of an app need the same version.

## 0.2.1

Most of what is new since 0.2.0. There are two small things to rewrite, and a few things behave in another way: read [Upgrading](./upgrading.md#new-in-021) before you take it. The sections of the alphas below have all of it.

- A `DataTable` with more than 200 rows and a `Tree` with more than 2,000 only have the rows near what is in sight on the page, and stay fast with 10,000. See [Long tables](./components/data.md#long-tables)
- `DataTable` has [pages](./components/data.md#pages-of-a-table) with `pageSize`, and `showFirst` for only the first rows
- A `Tree` takes links, buttons, marks and headings that fold, and a `menu` for its rows. A `Menu` has a `SubMenu`, and the app can open a `Menu` and a `Popover` with `open`
- New components: `Checkbox`, `Radio`, `RowButton`, `PictureCard` and `FileButton`, with `pickFiles` for a menu or a shortcut. `Tabs` can be `vertical`
- New charts: `BoxPlot` and `Waterfall`. `BarChart` can have [a line over the bars](./charts.md#a-line-over-the-bars), and with `events` a line where something happened
- `WidgetDashboard` can undo and redo, and has widgets in groups, a search and a "Duplicate" button
- The new package `@najimu/heic` shows the [photos of an iPhone](./components/media.md#photos-of-an-iphone) in every browser
- Fields work with React Hook Form, and `setUpTestDom()` prepares jsdom and happy-dom for your [tests](./testing.md)
- For AI assistants, `@najimu/ui` has the English guide in it, and each component a short page: [Work with an AI assistant](./ai.md)
- On paper only the content of an `AppLayout` is printed, in light colors

## 0.2.1-alpha.11

- `DataTable` takes `pageSize`, which sorts and filters all rows before it splits them into pages. The `id` of a row can be a number, and the `<table>` has the name too. `Pagination` needs no `href` when it has `onChange`. See [Pages of a table](./components/data.md#pages-of-a-table)
- A heading of a `Tree` can fold with `collapsible`, and a `menu` of the tree gives each row a menu that is only made when it opens. A row can have a `label` and a `name` of its own
- A `Popover` can be opened by the app with `open`, shows with `active` that something in it is in effect, and closes when an `<iframe>` is pressed. A function as its content is now called when it first opens. See [Upgrading](./upgrading.md) if your tests look for the content before that

## 0.2.1-alpha.10

- A `DataTable` with more than 200 rows only has those near what is in sight on the page: 10,000 rows show in a twentieth of the time. `wholeUpTo` says from how many rows on, and `wholeUpTo={Infinity}` keeps all of them there. The search of the browser does not find the others. See [Long tables](./components/data.md#long-tables), and [Upgrading](./upgrading.md) if your tests look for rows far down
- Fields made of several elements, such as `RichSelect`, `ComboBox` and the date fields, take `ref`, `onFocus`, `onBlur` and `data-*`, so they work with React Hook Form
- New `Checkbox` and `Radio`. They are the same as `Choice` with a `type`, which stays
- `setUpTestDom()` from `@najimu/ui/testing` adds what jsdom and happy-dom lack. See [Testing](./testing.md)
- `@najimu/ui` has the English guide in it, as Markdown: `node_modules/@najimu/ui/docs/llms.txt` and the pages beside it. An AI assistant then reads the guide of the installed version, also without a network. The download grows from about 725 to 1,080 KB; your bundle does not change. The text for `AGENTS.md` in [Work with an AI assistant](./ai.md) now begins there
- A toast shown right after the app closes a dialog with `open` now appears. When an item of a `Menu` moves the focus to a field or a dialog, it stays there
- In development, the console says when `locale` is set to a language whose `words` were not passed. In React, type errors name the props of the component, such as `DialogProps`, in place of all that they are made of
- The guide can be searched with words such as "modal" and "dropdown", and has a page for those who come from another library. `@najimu/docs` has `search.synonyms` for this

## 0.2.1-alpha.9

- For AI assistants, `llms.txt` says what each page is about and which components it explains, and each component and function has a short page of its own, such as `parts/DataTable.md`. Take the new text for your `AGENTS.md` from [Work with an AI assistant](./ai.md)
- About 490 props that had no explanation now have one, in the guide and in your editor. The guide also has the types of the props, and the options and results of the hooks

## 0.2.1-alpha.8

- `BarChart` and `LineChart` take `events`: what happened at a row, such as a release, is a line with a short name, as in `TimeSeriesChart`
- An item of a `Tree` takes `href`, `mark`, `actions` and `section`, as in a `NavList`
- A `Menu` can be opened by the app with `open`, makes its items only when it opens if they are a function, and takes a `header`. `closesMenu` closes it also for an item with `checked`
- A row that comes or goes inside an `AppLayout` with `nav` no longer has the browser style the whole page again
- On a phone a long `Table` that names its rows with `<th>` is much faster when a row comes or goes

## 0.2.1-alpha.7

- The arrow keys go through a long `Tree` faster: it no longer looks anew for what is in sight each time it is drawn

## 0.2.1-alpha.6

- A long `Tree` keeps fewer rows on the page: only those in sight and a few around them
- `pickFiles` and `FileButton` take `onCancel`, for when no file is chosen

## 0.2.1-alpha.5

- `Tree` takes `wholeUpTo`: with more open rows than that, only those near what is in sight are on the page. It is 2,000 unless you give it, and a lower one keeps a tree fast that is drawn again often. Rows that went out of sight no longer pile up
- Long lists draw only the rows that changed: the lists to choose from, `CommandPalette`, `LogView`, `TraceView`, `AlertList`, `EventTimeline`, `ConversationList`, `TrackList`, `UploadList`, `DownloadList`, `MemberList` and `InvitationList`. With many `SwipeActions` the first draw is faster

## 0.2.1-alpha.4

- `SubMenu` is an item of a `Menu` or a `ContextMenu` that opens more items beside it. `pickFiles` asks for files from an item of a menu or a shortcut, `FileButton` takes `directory` for a whole folder, and `PictureCard` takes `size="s"`. On an iPhone and an iPad, files with an ending of your own can be chosen
- On a phone the list of `WidgetDashboard` is over the dashboard, with room to search in it. It makes way for what is dragged out of it. And what is added while the list is open can go to the right end, as without the list
- The numbers that show on hover in a chart stay within its width: on a phone or in a narrow panel they are no longer cut off, and the panel is not scrolled to the side

## 0.2.1-alpha.3

- `Tabs` and `TabList` take `vertical`: the tabs are one below the other, at the side of the view, and the up and down arrows go through them. See [Tabs](./components/navigation.md#views-of-one-page)
- A `Tree` with more than 2,000 open rows only has those near what is in sight on the page, and stays fast. The search of the browser and a printed page do not have the others: give it a field that filters
- `DocumentTabs`, and a `DragArea` with `transfer`, can be dragged in again right after a drag in the web views of apps on Mac and Linux. What is let go just as it comes over a list is no longer lost
- A long name at the right end of a chart, such as `6/9 (Tue)`, no longer reaches out of it and makes a narrow page scroll to the side. On a phone, the last name is left out where it would run into the one before
- `@najimu/markdown` reads Markdown with marked 18.4.4: long lists and quotes no longer slow it down, and some rare forms of tables, links and emphasis are read correctly

## 0.2.1-alpha.2

- `RowButton` is a row that is pressed as a whole, `PictureCard` a picture with its name below, and `FileButton` a `Button` that asks for files. `Dialog` has `fullscreen`, `Heading` has `level={4}`, and the tools, `Menu`, `ContextMenu`, `ColorSwatches` and `Disclosure` take `size`. A `Tool` with text is as wide as its text now
- `WidgetDashboard`: `Undo` and `Redo` while `editing` (Ctrl+Z), `group` for the list of widgets and a search in a long one, `data` for lists and objects that an `editor` keeps, and `grows` for a widget that gets as high as what is in it. See [Your widgets](./components/dashboards.md#your-widgets)
- Where a `WidgetDashboard` is too narrow for its arrangement, each widget is as high as what is in it, up to its `maxSize`. On a phone, the list of widgets is closed at first, and a dashboard with many columns is no longer scrolled to the side while `editing`
- Two new charts: `BoxPlot` compares [how several kinds are spread](./charts.md#how-several-kinds-are-spread), and `Waterfall` shows [what made a number more or less](./charts.md#what-made-it-more-or-less)
- In `BarChart`, a series with `shape: 'line'` is a line over the bars: [A line over the bars](./charts.md#a-line-over-the-bars)
- On paper, `AppLayout` prints only the content, the charts keep their bars and colors, and the dark theme is light. CSS of your own that hid the sides for print can go
- `showFirst` of `DataTable` shows only the first rows, with a button for more. Sorting, filters and totals are of all rows

## 0.2.1-alpha.1

Nothing to rewrite from 0.2.0.

- `@najimu/heic` shows the photos of an iPhone (HEIC) in the browsers that do not open them, in all components that show pictures: `<UiProvider decodeImage={decodeHeic}>`. See
  [Photos of an iPhone](./components/media.md#photos-of-an-iphone)
- In `WidgetDashboard`, the panel of a widget has a "Duplicate" button, and the board scrolls to a widget that was just added and marks it for a moment. The number in a small
  `DonutChart` no longer lies over its ring. See [From a `Dashboard`](./components/dashboards.md#from-a-dashboard) to carry over saved boards
- On a phone 360px wide, `DateRangePicker` has both dates and the button of the calendar in one row. Under 480px its digits are 16px on touch, and the room around them is smaller

## 0.2.0

The first version since 0.1.4 that is not an alpha. Some props have other names, text and controls are larger, and the main color is ink: read [Upgrading](./upgrading.md#new-in-020)
before you take it. For an app that is on 0.1.4, this is the most of what is new:

- A new look, with the colors, the sizes and more of it in the `tokens` of the [theme](./theming.md)
- Controls that keep their value themselves, so that a form needs no state: [Forms](./forms.md#values)
- The pages of an app at its side, with folders and a search: [`Sidebar`](./components/navigation.md#a-sidebar)
- Two new packages: [`@najimu/organization`](./components/organizations.md) for members, roles and teams, and
  [`@najimu/docs`](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme) for sites of documentation
- [Video calls](./components/calls.md), and [charts for numbers that are watched](./charts.md#numbers-that-are-watched)
- More parts [without a framework](./without-a-framework.md)
- Pages of the guide for [React](./frameworks/react.md), [Next.js](./frameworks/nextjs.md), [Astro](./frameworks/astro.md), [Preact](./frameworks/preact.md) and
  [Hono](./frameworks/hono.md)

The sections of the alphas below have all of it. Since 0.2.0-alpha.9 there is also:

- `WidgetDashboard` of `@najimu/dashboard`: people take widgets from a list, put them in any place, make them any size and change what they show:
  [Dashboards](./components/dashboards.md#a-dashboard-that-people-make-themselves). Charts and `BarList` have `height="fill"`, to be as high as their place
- `DocumentTabs`: the files or pages that a user has open. The tabs can be closed and put in another place, with the mouse, a finger, the keys or a menu:
  [Files that are open](./components/navigation.md#files-that-are-open)
- With `transfer`, what is dragged in a `DragArea` also goes to other windows of your app, and comes from them: [Other windows](./components/drag-and-drop.md#other-windows)
- `Video` says in the middle that it loads, and hides its buttons while it plays: the mouse, a tap or the keyboard brings them back. A tap no longer pauses. The line of
  `MediaSeek` shows more clearly how far the file is loaded, and `useMedia` tells `loading`
- `Table`, and `table` of `@najimu/ui/dom`, have lower rows with `compact`, for a panel with little room
- `createInspector` of `@najimu/devtools` tells about an element after a wait, or only shows its boxes, with `labelDelay`. `setLabelDelay` changes it later
- `colorField` and `colorInput` of `@najimu/ui/dom` tell what was typed with Enter too, before a form is sent
- In the search of `@najimu/docs`, a page whose title is exactly what was typed comes first, and a page that has the words of the question is less often pushed down by the pages
  with a similar meaning
- On a phone, a long name in the bar of `@najimu/docs` is cut with "…" instead of hidden
- In Safari, the Enter that takes a Japanese, Chinese or Korean word no longer also chooses an item, runs a command or saves a field, such as in `ComboBox`, `CommandPalette`,
  `InlineEdit` and `DataGrid`
- `Frame` holds its `src` to the same rule as the address of a link, and the props that a component hands on to its element are held to theirs also where a value is no string:
  [Upgrading](./upgrading.md#props-that-can-no-longer-be-written)
- A very long address in `ChatText` no longer slows the page down
- `najimu-docs dev` and `najimu-docs preview` serve only the files of the site
- An app with React 18, Preact 10, Hono 4 or older stops with an error. Before, Bun installed them together without a word, and only some components broke: [Install](./install.md)

## 0.2.0-alpha.9

- The search by meaning of `@najimu/docs` finds more in everyday words, most of all in Japanese and Chinese. A reader's browser loads about 18 MB for it, 1 MB more than before,
  and the build gets a model of 25 MB. The usual search is also ready sooner in Japanese and Chinese
- In the search of `@najimu/docs`, a page with a similar meaning that comes up to three seconds late is now chosen for Enter too, unless the reader has moved the pointer, scrolled
  or used the arrow keys
- The bar on top of `@najimu/docs` has the button of the pages first, then the logo, the name and the version in short, as `alpha.9`: none of them moves when the pages open or
  close. The links are beside the search, and the button of the outline is last. Up to a width of 1100px the links are in the menu, and the pages can no longer be narrower than 264px
- `CommandPalette`, and with it the search of `@najimu/docs`, closes with a press beside it. A phone has no Escape, and there was no other way
- `colorField` and `colorInput` of `@najimu/ui/dom` take also what is no color with `format: 'text'`: [Without a framework](./without-a-framework.md#what-there-is). Where there is
  little room, the text of `colorField` gets narrower before its buttons go to the next line
- The code in `CodeBlock`, `Markdown` and `LogText` and the number on the button of a comment have the font of the theme. They had that of the browser
- An `AppLayout` with both `nav` and `aside` has room for the content on an upright tablet: up to a width of 1056px, the button in the bar pulls out `aside`:
  [Layout](./components/layout.md#a-side-panel-at-the-end)

## 0.2.0-alpha.8

- `colorField`, `colorInput` and `colorSwatches` of `@najimu/ui/dom` take every color of CSS with `format: 'css'`, and give it as it was written. `setColor` shows another color
  later: [Without a framework](./without-a-framework.md#what-there-is)
- `Disclosure` takes `onToggle`, and the `title` of `disclosure` in `@najimu/ui/dom` may be elements for TypeScript too
- What is typed right after a shortcut has opened a `Dialog` or a `CommandPalette` is all in its field. Before, the first letters could get lost
- `@najimu/docs` shows a large picture for a link to the site, with `image` or an `og:image` in `head`, and `install` changes the command on the pages of a prerelease:
  [Config](https://github.com/aozame-io/najimu/tree/main/packages/docs#config)
- `@najimu/docs` draws the alerts of GitHub (`> [!WARNING]`) as boxes, and the menu for copying a page opens its `llms.txt`. The pages as Markdown say which guide they are in,
  and link to a drawn top page by its address. The menu of pages shows the names as `README.md` writes them, no longer with a capital
- After a sentence, the search of `@najimu/docs` has the first of the pages with a similar meaning ready for Enter. Before, the choice stayed on the first page with the words
- The text of a guide of `@najimu/docs` is no longer narrow on an upright tablet: up to a width of 1056px, a button in the bar on top pulls out the outline
- On a phone, a table with a few columns also fits without scrolling when the font of the phone is a wide one: [Lists and tables](./components/data.md#tables-on-a-phone)
- Where there is little room, the buttons of a `Notice` and of a toast go below the text, and a `SettingRow` keeps a short button beside it. The button that closes a `Notice` is
  no longer inside `.najimu-actions`: a test that looks for it there can use `[data-notice] button`
- `GuideTips` also shows the words for a field that gets the focus right after the page has appeared. Before, they could stay away
- `Image` of `@najimu/media` with `decode` no longer shows for a moment that the picture could not be loaded

## 0.2.0-alpha.7

- The search of `@najimu/docs` finds pages by what a sentence means, with `search.meaning`:
  [Search by meaning](https://github.com/aozame-io/najimu/tree/main/packages/docs#search-by-meaning)
- `CommandPalette` takes `ready`, which keeps the choice where it is when more comes above it: [Menus, dialogs and popovers](./components/overlays.md#all-actions-by-name)
- On a phone, the column that names the rows of a table gets narrower than before, so that a table with a few columns fits without scrolling:
  [Lists and tables](./components/data.md#tables-on-a-phone)
- `@najimu/maps` and `@najimu/street-map` in one app no longer change the look of each other's map and its buttons
- A `TextField` with `before` or `after` no longer sticks out of a narrow form
- `astro build` keeps the styles of the components that are in no island. The setting `vite.resolve.noExternal` for Najimu can go: [Astro](./frameworks/astro.md)
- The guide has pages for [React](./frameworks/react.md), [Next.js](./frameworks/nextjs.md), [Astro](./frameworks/astro.md), [Preact](./frameworks/preact.md) and
  [Hono](./frameworks/hono.md)

## 0.2.0-alpha.6

Buttons have other props, and text and controls are larger. Read [Upgrading](./upgrading.md#the-colors-are-ink) before you take it.

- Najimu has a new logo, and its colors are ink: near black in the light theme, near white in the dark one. An app with its own `accent` keeps that.
  [Upgrading](./upgrading.md#the-colors-are-ink) has the colors of before
- The components have a new look: larger text and controls, the pages of an app from the top of the window to the bottom, and solid ink for the button to press alone.
  `Button` says how strong it is with `emphasis` and `tone`: [Upgrading](./upgrading.md#buttons-say-how-strong-they-are) has the props to rewrite
- `tokens` takes `surfaceRaised`, `buttonBorder` and `lineHeight`. `Muted` has `size="s"`, and `Disclosure` and `Accordion` take a `className`. A set of colors that is dark
  goes with `theme="dark"`: [Theming](./theming.md#colors-that-are-dark)
- A page with `UiProvider` no longer bounces at its top and bottom, and what opens over a page does not scroll the page behind it:
  [Theming](./theming.md#the-top-and-the-bottom-of-the-page)
- `@najimu/ui/dom` has tabs, tables, details, a field for a color, one for files and `kbd`, and `buttonLink`, `iconButton`, `toolLink` and a `size` for the buttons: [Without a framework](./without-a-framework.md#what-there-is)
- `Table` takes `narrow="stack"`, which puts the cells of a row below each other where there is no room, and `TableSection` names the rows below it:
  [Lists and tables](./components/data.md#tables-on-a-phone)
- `IconButton` takes `pressed` for one that stays on, and `ToolLink` is a link in a [toolbar](./components/toolbars.md)
- A new package, `@najimu/docs`, makes a site like this one from a folder of Markdown and one config file, in the theme of your project.
  A repository with several packages can have a guide for each. See [its README](https://github.com/aozame-io/najimu/tree/main/packages/docs#readme)

## 0.2.0-alpha.5

An `AppLayout` that you have also behaves in another way, see [Upgrading](./upgrading.md#what-behaves-in-another-way).

- `Sidebar` puts a name, a search and a footer around the pages of an app. `NavList` has headings (`section`), folders, `collapsible`, `mark` and `actions`. See
  [Navigation](./components/navigation.md#a-sidebar)
- `AppLayout` keeps the width of its sides, and whether they are open, with `remember`, so an app needs no code of its own for it. It has `navOpen` and `onNavOpenChange`, and
  the pages stay at the side of a narrow window of a computer. See [Layout](./components/layout.md#a-side-panel-at-the-end)
- Pressing the edge of a side of an `AppLayout` no longer scrolls the page

## 0.2.0-alpha.4

- `useDevice` says whether the page is on a phone, a tablet or a computer, and its system, whatever the width of the window. `deviceOf` does the same without a framework and on a
  server. See [Phones and tablets](./phones.md#a-phone-a-tablet-or-a-computer)

## 0.2.0-alpha.3

- A press on the arrow of a row in `TreeSelect` only opens and closes that row. Before, it chose the row too
- The arrow of a `Select` no longer disappears in the high contrast mode of the system

## 0.2.0-alpha.2

- `@najimu/organization` has `OrgEditor`, which puts departments and their people in order, and `OrgSelect`, a field for a person, a department or a title. See [Organizations](./components/organizations.md#departments-and-their-people)
- A page that carries its CSS in itself can take only the styles of the charts on it, such as `@najimu/charts/styles/barChart.css`. See [Charts](./charts.md#only-the-styles-of-some-charts)
- Escape puts the numbers away in `StateTimeline`, `Treemap` and `Sankey` too
- The focus goes back to where it was also when the app takes an open `Dialog`, `ConfirmDialog`, `Drawer` or `FilePreview` off the page, such as in `onCancel`

## 0.2.0-alpha.1

The first alpha of 0.2.0. It renames some props, so read [Upgrading](./upgrading.md#new-in-020) before you take it.

### New parts

- A new package, `@najimu/organization`, has the parts to manage an organization: members, invitations, permissions, teams. See [Organizations](./components/organizations.md)
- `@najimu/chat` has the screens of a video call: `VideoCall`, `CallLobby`, `IncomingCall`, and `useCallMedia` for the camera and the
  microphone. See [Video calls](./components/calls.md)
- `@najimu/charts` has the charts of a monitoring screen: `TimeSeriesChart`, `Gauge`, `Histogram`, `StateTimeline`, `HostMap`, `ServiceMap`, `FlameGraph`, `Candlestick`, `Treemap`,
  `Funnel` and `Sankey`. See [Charts](./charts.md#numbers-that-are-watched)
- `@najimu/dashboard` has the parts around them: `TimeRangePicker`, `RefreshButton`, `QueryField`, `LogView`, `TraceView`, `AlertList` and `ServiceGoal`. See [Dashboards](./components/dashboards.md#the-time-that-all-of-it-shows)
- `StageLayout` puts a chat or anything else beside a video or a call, and has a theater view. See [Pictures and video](./components/media.md#a-video-with-a-chat-beside-it)
- `FilterBar` narrows any list, and `SearchBox` suggests what to search for. See [Data](./components/data.md#searching-and-filtering)
- `DateTimePicker` is a day with a time. Calendars go far with `jumps`, and tell which month shows with `onMonthChange`. See [Dates](./components/dates.md#a-day-with-a-time)

### Forms and fields

- `value`, `defaultValue` and `onChange` can all be left out of `RichSelect`, `TreeSelect`, `ComboBox`, `MultiSelect`, `ListBox`, `Slider`, `RangeSlider`,
  `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `MonthSelect`, `TimeSelect`, `SegmentedControl`, `ColorPicker`, `ColorGroup` and `ColorPopover`: with a `name` they work
  in a form without any state. See [Forms](./forms.md#values)
- `FormField` takes `required` without a word: it is said in the language of the page
- `FormField` counts the characters with `limit`, and `TextArea` grows with its text (`grows`). See [Forms](./forms.md#how-long-a-text-may-be)
- `ComboBox` and `MultiSelect` add what is not in the list with `onCreate`, and `MultiSelect` has `max`. See [Choosing](./components/choosing.md#words-that-are-not-in-the-list-yet)
- `DropZone` has `maxFileSize` and `maxFiles`, and `onRefuse` gets the reasons. See [Files](./components/text-fields.md#files)
- `SegmentedControl` has `disabled`
- A `MonthSelect` is empty when the app takes its value away

### Dialogs, menus and messages

- `Dialog`, `ConfirmDialog`, `Drawer` and `CommandPalette` take `open` and `onClose`, and need no `id` then. `ConfirmDialog` has `onCancel`
- `ToolButton` has `opens` and `closes`, as `Button`
- `MenuItem` has `href` for a link, `tone="danger"` and `disabled`. See [Menus](./components/overlays.md#a-list-of-actions)
- The content of a `Popover` can be a function that gets what closes it
- `CommandPalette` has `onSearch`, to find things on a server
- A toast can have an `id`, a `title` and `busy`: the next one with the same `id` takes its place. `Notice` has `busy` too

### Data, charts and media

- `DataTable` has a last row (`total` on a column), rows that open (`details`) and columns that can be hidden (`hideable`). See [Data](./components/data.md#totals-details-and-hidden-columns)
- `Steps` have a `description`, an `error` and a way back, and the items of `NavList` and `BottomNav` a `count`. See [Navigation](./components/navigation.md#steps)
- `BarChart` stacks shares of 100% with `stacked="share"`, and `rowColors` of a series says what its colors mean. `BarChart`, `LineChart` and `DonutChart` have
  `onOpen` for a press
- A widget of a `Dashboard` opens over the whole page with `enlargeable`, and has a `description`. `DataGrid` has `onSort` and `onAdd`, the columns of a `Board`
  have `actions` and a `footer`, and an event of a `Schedule` has a `place`
- `Progress` without `value` shows that something goes on. `max` is 1 when it is left out, also in `ProgressCircle` and `Meter`
- The small window of `MiniWindowHost` can be dragged wider at its edge, and a `Video` in it has a button that sends it to the corner. `useMiniWindow().dock()` does the same
- `ChatMessages` has `compact`, for a busy chat beside a video
- `@najimu/icons` has a hand, a phone that hangs up, a camera that is off, and a shared screen

### Corrections

- `SearchField` calls the `onKeyDown` of the app, which it left out before
- In Safari, pressing a part of `DateField`, `TimeField` or a date picker selects its digits, as in other browsers. Before, what was typed then went between the old digits
- `Gallery` and `Carousel` stop at the right picture in Safari when they are told to go on while they still move
- A gallery and a carousel no longer stop halfway when they are pressed quickly
- Saving a page with long code as a picture no longer freezes it

## 0.1.4

- `UiProvider tokens` takes `headingSize`, `fontWeight`, `fontWeightBold`, `space`, `shadow`, `shadowSmall` and `chartColors`. See [Theming](./theming.md)
- `BarChart` colors single bars with `rowColor`, `BarList` takes `null` and a `note`, and `ScatterChart` has `onOpen` for a press. See [Charts](./charts.md)
- `EventTimeline` puts `periods` that do not overlap into one column

## Older versions

- [0.1.3](https://github.com/aozame-io/najimu/releases/tag/v0.1.3): long lists, tables and accordions stay fast, and the [sample apps](./samples.md) are there. `EventTimeline` has `open`
- [0.1.2](https://github.com/aozame-io/najimu/releases/tag/v0.1.2): the small parts [without a framework](./without-a-framework.md), and less code in your app
- [0.1.1](https://github.com/aozame-io/najimu/releases/tag/v0.1.1): `Carousel` and `EventTimeline` corrected, days and times in `ScatterChart`, and the parts to [look at a page](./components/page-tools.md)
- [0.1.0](https://github.com/aozame-io/najimu/releases/tag/v0.1.0): the first version
