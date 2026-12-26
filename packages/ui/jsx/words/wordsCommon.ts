/** The words that many components share, and those of small parts. They are part of `Words` (./words.ts). */
export type CommonWords = {
  /** Calendar */
  previousMonth: string;
  nextMonth: string;
  openCalendar: string;
  chooseFirstDay: string;
  chooseLastDay: string;
  /** The two ends of a range, of days or of numbers. */
  from: string;
  to: string;
  /** Pagination */
  previousPage: string;
  nextPage: string;
  /** Lists to choose from */
  openList: string;
  /** What a closed list says while nothing is chosen. */
  choose: string;
  /** What a search came to, also for 0. */
  found: (count: number) => string;
  chosen: string;
  /** The last line of a list, for words that are not in it: `Add “music”`. */
  addNew: (text: string) => string;
  /** When no more can be chosen. */
  chooseUpTo: (max: number) => string;
  selectAll: string;
  remove: (title: string) => string;
  /** Fields */
  /** After the label of a field that has to be filled in. */
  required: string;
  /** How long a text may be, before and after it is too long. */
  charactersUpTo: (limit: number) => string;
  tooLong: (limit: number) => string;
  clear: string;
  showPassword: string;
  decrease: string;
  increase: string;
  hue: string;
  saturation: string;
  brightness: string;
  colorCode: string;
  /** The parts of a color picker */
  opacity: string;
  red: string;
  green: string;
  blue: string;
  colorFormat: string;
  pickFromScreen: string;
  /** Dialogs, notices and the rest */
  close: string;
  /** The button that opens the pages of the app on a small screen, and their list. */
  menu: string;
  skipToContent: string;
  cancel: string;
  done: string;
  /** Schedule */
  today: string;
  previousWeek: string;
  nextWeek: string;
  previousDay: string;
  nextDay: string;
  view: string;
  allDay: string;
  /** The button that adds an event to a day: `Add on Tuesday, December 22, 2026`. */
  addOn: (day: string) => string;
  /** The events of a day that have no room: `2 more`. */
  moreEvents: (count: number) => string;
  movedEvent: (title: string, when: string) => string;
  /** Rating: `3 of 5`. Also a rating that is only shown, which may be `4.5`. */
  outOf: (value: number, max: number) => string;
  /** AvatarGroup: the people that are not shown. */
  more: (count: number) => string;
  /** Breadcrumbs: the button that shows the levels that are folded away. */
  levels: (count: number) => string;
  /** InlineEdit: the button that turns the text into a field. */
  edit: (label: string) => string;
  /** ErrorPage: the line that opens the technical message. */
  details: string;
  /** Players: the name of the line that shows where a sound or a video is, and of its volume. */
  seek: string;
  /** Where it is, of how long it is: `1 minute, 5 seconds of 3 minutes, 20 seconds`. */
  timeOf: (time: string, total: string) => string;
  play: string;
  pause: string;
  volume: string;
  mute: string;
  /** AppLayout: the part beside the content where the app gives it no name. */
  sidePanel: string;
  /** AppLayout: the edge of that part, which changes how wide it is: `Resize Details`. */
  resize: (label: string) => string;
  /** Image: the button that shows the picture large, and the name of a large picture that has no `alt`. */
  enlarge: string;
  picture: string;
  /** The button that loads again what could not be loaded. */
  retry: string;
  /** UnsavedBar: what it says, and the button that puts the saved values back. */
  unsaved: string;
  putBack: string;
  /** DataTable: the button in the head of a column that opens its filter, and its name while it filters. */
  filterBy: (column: string) => string;
  filteredBy: (column: string) => string;
  clearFilters: string;
  /** The button over the table that chooses the columns to show, and the name of the last row. */
  columns: string;
  sum: string;
  /** The two ends of a range of numbers. */
  minimum: string;
  maximum: string;
  /** What is said after the rows were sorted: `Name, ascending`. */
  sortedBy: (column: string, direction: 'ascending' | 'descending') => string;
  /** Lists and tables that load part by part */
  loading: string;
  loadMore: string;
  /** Frame: when the page did not come, the link that opens it elsewhere, and the button of a poster. */
  frameFailed: string;
  frameOpen: string;
  frameLoad: (title: string) => string;
};

export const enCommon: CommonWords = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  openCalendar: 'Open the calendar',
  chooseFirstDay: 'Choose the first day',
  chooseLastDay: 'Choose the last day',
  from: 'From',
  to: 'To',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  openList: 'Show the list',
  choose: 'Choose',
  found: (count) => {
    if (count === 0) return 'No results';
    return count === 1 ? '1 result' : `${String(count)} results`;
  },
  chosen: 'Chosen',
  addNew: (text) => `Add “${text}”`,
  chooseUpTo: (max) => `No more than ${String(max)} can be chosen`,
  selectAll: 'Choose all',
  remove: (title) => `Remove ${title}`,
  required: 'Required',
  charactersUpTo: (limit) => `Up to ${String(limit)} characters`,
  tooLong: (limit) => `Too long. Use up to ${String(limit)} characters.`,
  clear: 'Clear',
  showPassword: 'Show password',
  decrease: 'Decrease',
  increase: 'Increase',
  hue: 'Hue',
  saturation: 'Saturation',
  brightness: 'Brightness',
  colorCode: 'Color code',
  opacity: 'Opacity',
  red: 'Red',
  green: 'Green',
  blue: 'Blue',
  colorFormat: 'Format',
  pickFromScreen: 'Pick a color from the screen',
  close: 'Close',
  menu: 'Menu',
  skipToContent: 'Skip to the content',
  cancel: 'Cancel',
  done: 'Done',
  today: 'Today',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  previousDay: 'Previous day',
  nextDay: 'Next day',
  view: 'View',
  allDay: 'All day',
  addOn: (day) => `Add on ${day}`,
  moreEvents: (count) => `${String(count)} more`,
  movedEvent: (title, when) => `${title}, ${when}`,
  outOf: (value, max) => `${String(value)} of ${String(max)}`,
  more: (count) => `${String(count)} more`,
  levels: (count) => `${String(count)} more levels`,
  edit: (label) => `Edit ${label}`,
  details: 'Details',
  seek: 'Seek',
  timeOf: (time, total) => `${time} of ${total}`,
  play: 'Play',
  pause: 'Pause',
  volume: 'Volume',
  mute: 'Mute',
  sidePanel: 'Side panel',
  resize: (label) => `Resize ${label}`,
  enlarge: 'Enlarge',
  picture: 'Picture',
  retry: 'Try again',
  unsaved: 'You have unsaved changes',
  putBack: 'Reset',
  filterBy: (column) => `Filter by ${column}`,
  filteredBy: (column) => `Filtered by ${column}`,
  clearFilters: 'Clear filters',
  columns: 'Columns',
  sum: 'Total',
  minimum: 'Minimum',
  maximum: 'Maximum',
  sortedBy: (column, direction) => `${column}, ${direction}`,
  loading: 'Loading',
  loadMore: 'Load more',
  frameFailed: 'This page did not load.',
  frameOpen: 'Open in a new tab',
  frameLoad: (title) => `Load ${title}`,
};
