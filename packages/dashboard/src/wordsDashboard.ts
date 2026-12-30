/** The words of a dashboard and of the periods it shows. They are part of `Words` (./words.ts). */
export type DashboardWords = {
  /** The corner of a widget, which changes its size: `Resize Orders`. */
  resizeWidget: (title: string) => string;
  /** The button that shows a widget over the whole page: `Enlarge Orders`. */
  enlargeWidget: (title: string) => string;
  /** The button below a `DataGrid`: `Add a row`. */
  addRow: string;
  narrower: string;
  wider: string;
  shorter: string;
  taller: string;
  /** Said after its size changed: `Orders, 2 wide, 1 high`. */
  resized: (title: string, width: number, height: number) => string;
  /** Said when it should get smaller than what is in it. */
  smallest: (title: string) => string;
  /** Said after it came to other cells of a `WidgetDashboard`: `Orders, column 2, row 1`. */
  placed: (title: string, column: number, row: number) => string;
  /** The widgets that an app has, in a list beside the dashboard. */
  widgetList: string;
  /** Below that: what to do with them. */
  widgetListHint: string;
  /** One of them, which a press adds: `Add Orders`. */
  addWidget: (title: string) => string;
  /** Said after it came to the dashboard. */
  added: (title: string) => string;
  /** A widget while the dashboard is edited: a press opens the panel with its settings. */
  editWidget: (title: string) => string;
  /** That panel, and what it asks for beside what the app does. */
  widgetSettings: string;
  widgetTitle: string;
  widgetPlace: string;
  widgetColumn: string;
  widgetRow: string;
  widgetWidth: string;
  widgetHeight: string;
  /** The button that adds one more like it. */
  copyWidget: string;
  removeWidget: string;
  /** Said after it was taken away. */
  removed: (title: string) => string;
  /** Said after `undo` and `redo`. */
  undone: string;
  redone: string;
  /** Above a long list of widgets, and what stands there when none fits. */
  findWidget: string;
  noSuchWidget: string;
};

export const enDashboard: DashboardWords = {
  resizeWidget: (title) => `Resize ${title}`,
  enlargeWidget: (title) => `Enlarge ${title}`,
  addRow: 'Add a row',
  narrower: 'Narrower',
  wider: 'Wider',
  shorter: 'Shorter',
  taller: 'Taller',
  resized: (title, width, height) => `${title}, ${String(width)} wide, ${String(height)} high`,
  smallest: (title) => `${title} cannot get smaller`,
  placed: (title, column, row) => `${title}, column ${String(column)}, row ${String(row)}`,
  widgetList: 'Widgets',
  widgetListHint: 'Drag one to its place, or press it.',
  addWidget: (title) => `Add ${title}`,
  added: (title) => `${title} added`,
  editWidget: (title) => `Edit ${title}`,
  widgetSettings: 'Edit widget',
  widgetTitle: 'Title',
  widgetPlace: 'Place and size',
  widgetColumn: 'Column',
  widgetRow: 'Row',
  widgetWidth: 'Width',
  widgetHeight: 'Height',
  copyWidget: 'Duplicate',
  removeWidget: 'Remove from the dashboard',
  removed: (title) => `${title} removed`,
  undone: 'Undone',
  redone: 'Done again',
  findWidget: 'Find a widget',
  noSuchWidget: 'No widget fits. Try another word.',
};

export const jaDashboard: DashboardWords = {
  resizeWidget: (title) => `${title}の大きさを変える`,
  enlargeWidget: (title) => `${title}を大きく見る`,
  addRow: '行を足す',
  narrower: '幅を狭く',
  wider: '幅を広く',
  shorter: '高さを低く',
  taller: '高さを高く',
  resized: (title, width, height) => `${title}、幅 ${String(width)}、高さ ${String(height)}`,
  smallest: (title) => `${title}はこれ以上小さくできません`,
  placed: (title, column, row) =>
    `${title}、左から ${String(column)} 列目、上から ${String(row)} 行目`,
  widgetList: 'ウィジェット',
  widgetListHint: '置きたい所へドラッグするか、押すと追加できます。',
  addWidget: (title) => `${title}を追加`,
  added: (title) => `${title}を追加しました`,
  editWidget: (title) => `${title}を編集`,
  widgetSettings: 'ウィジェットの編集',
  widgetTitle: '題名',
  widgetPlace: '位置と大きさ',
  widgetColumn: '左から',
  widgetRow: '上から',
  widgetWidth: '幅',
  widgetHeight: '高さ',
  copyWidget: '複製',
  removeWidget: 'ダッシュボードから外す',
  removed: (title) => `${title}を外しました`,
  undone: '元に戻しました',
  redone: 'やり直しました',
  findWidget: 'ウィジェットを探す',
  noSuchWidget: '当てはまるウィジェットがありません。別の言葉で探してください。',
};

export const zhHansDashboard: DashboardWords = {
  resizeWidget: (title) => `调整${title}的大小`,
  enlargeWidget: (title) => `放大${title}`,
  addRow: '添加一行',
  narrower: '变窄',
  wider: '变宽',
  shorter: '变矮',
  taller: '变高',
  resized: (title, width, height) => `${title}，宽 ${String(width)}，高 ${String(height)}`,
  smallest: (title) => `${title}无法再缩小`,
  placed: (title, column, row) => `${title}，第 ${String(column)} 列，第 ${String(row)} 行`,
  widgetList: '小组件',
  widgetListHint: '拖到想放的位置，或点按添加。',
  addWidget: (title) => `添加${title}`,
  added: (title) => `已添加${title}`,
  editWidget: (title) => `编辑${title}`,
  widgetSettings: '编辑小组件',
  widgetTitle: '标题',
  widgetPlace: '位置和大小',
  widgetColumn: '列',
  widgetRow: '行',
  widgetWidth: '宽',
  widgetHeight: '高',
  copyWidget: '复制一份',
  removeWidget: '从仪表盘移除',
  removed: (title) => `已移除${title}`,
  undone: '已撤销',
  redone: '已重做',
  findWidget: '查找小组件',
  noSuchWidget: '没有符合的小组件。请换个词试试。',
};
