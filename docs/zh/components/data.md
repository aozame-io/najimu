# 数据（Data）

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/dashboard`。请看[软件包](../install.md#packages)。

- 行和列：`Table`。要排序、筛选或选择行：`DataTable`
- 筛选列表和搜索框：[`FilterBar` 和 `SearchBox`](#searching-and-filtering)
- 关于一件东西的信息：`DataList`
- 层层嵌套的内容：`Tree`
- 从上到下排列的项目，也可以分批加载：`List`
- 成千上万行：`VirtualList`
- 像电子表格一样使用的表格：`DataGrid`
- 由用户决定的顺序：`SortableList`；自己的元素用 [`DragArea`](./drag-and-drop.md)
- 在列之间移动的卡片：`Board`
- 附属于某物的短词：`Tags`
- 少量已发生的事件：`Timeline`。按小时、按天或按周显示数百个事件：`EventTimeline`

## 表格 {#tables}

`Table` 与 HTML 一样接受行。当一行的第一个单元格是该行的名称时，使用 `<th scope="row">`。

```tsx file=src/Prices.tsx live
import { Table } from '@najimu/ui/react';

export default function Prices() {
  return (
    <Table label="Prices">
      <thead>
        <tr>
          <th scope="col">Coffee</th>
          <th scope="col">250 g</th>
          <th scope="col">1 kg</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">House blend</th>
          <td>$12</td>
          <td>$42</td>
        </tr>
        <tr>
          <th scope="row">Dark roast</th>
          <td>$14</td>
          <td>$48</td>
        </tr>
      </tbody>
    </Table>
  );
}
```

`DataTable` 以数据的形式接受行。给列加上 `value`，表格就会按它对行排序和筛选：

```tsx file=src/Orders.tsx live
import { Badge, DataTable, Empty, type Column } from '@najimu/ui/react';
import { useState } from 'react';

type Order = { id: string; customer: string; total: number; paid: boolean; day: string };

const ORDERS: Order[] = [
  { id: '1040', customer: 'Aoi Tanaka', total: 48, paid: true, day: '2026-12-18' },
  { id: '1041', customer: 'Ben Okafor', total: 12, paid: false, day: '2026-12-20' },
  { id: '1042', customer: 'Chloé Martin', total: 96, paid: true, day: '2026-12-22' },
];

const COLUMNS: Column<Order>[] = [
  {
    id: 'customer',
    title: 'Customer',
    sortable: true,
    filter: 'text',
    value: ({ customer }) => customer,
    cell: ({ customer }) => customer,
  },
  {
    id: 'total',
    title: 'Total',
    sortable: true,
    filter: 'number',
    end: true,
    value: ({ total }) => total,
    cell: ({ total }) => `$${total}`,
  },
  {
    id: 'paid',
    title: 'State',
    filter: [
      { id: 'paid', title: 'Paid' },
      { id: 'waiting', title: 'Waiting' },
    ],
    value: ({ paid }) => (paid ? 'paid' : 'waiting'),
    cell: ({ paid }) => (
      <Badge tone={paid ? 'success' : 'warning'}>{paid ? 'Paid' : 'Waiting'}</Badge>
    ),
  },
  {
    id: 'day',
    title: 'Ordered',
    sortable: true,
    filter: 'date',
    nowrap: true,
    value: ({ day }) => day,
    cell: ({ day }) => day,
  },
];

export default function Orders() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      label="Orders"
      columns={COLUMNS}
      rows={ORDERS}
      defaultSort={{ column: 'customer', direction: 'ascending' }}
      selected={selected}
      onSelect={setSelected}
      selectLabel={({ customer }) => `Choose the order of ${customer}`}
      empty={<Empty>No orders yet.</Empty>}
    />
  );
}
```

### 排序和筛选 {#sorting-and-filtering}

`sortable` 会把列标题变成按该列排序的按钮。`filter` 会在标题旁边放一个按钮，用来打开该列的筛选：

| `filter`          | 用户输入的内容             | 列的 `value`                             |
| ----------------- | -------------------------- | ---------------------------------------- |
| `'text'`          | 词语。行必须包含所有词语   | 文本                                     |
| `'number'`        | 最小值、最大值，或两者     | 数字                                     |
| `'date'`          | 开始日期、结束日期，或两者 | 形如 `2026-12-22` 的日期，后面可以带时间 |
| `'select'`        | 行中已有的值里的几个       | 文本                                     |
| `[{ id, title }]` | 你自己命名的选项里的几个   | 选项的 `id`                              |

表格遵循以下规则：

- 数字按大小排序。文本按该语言的顺序排序，`file2` 排在 `file10` 之前
- 值相同的行保持你给出的顺序。没有值的行，无论升序还是降序都排在最后
- 范围包含两端：最小值为 3 时，3 会显示
- 文本筛选不区分大小写、全角和半角、重音符号，以及平假名和片假名
- 只有通过所有列的筛选的行才会显示。表格下方会显示剩下的行数，以及清除筛选的按钮。屏幕阅读器会读出行数和新的顺序
- 全选会选中正在显示的行。已选中的行被筛选隐藏时，仍然保持选中

排序所用的语言是 `locale`，没有时用 provider 的语言。用汉字写的日语名字不会按读音排序：需要按读音排序时，请把假名读音交给 `value`，在 `cell` 中显示名字。

表格会记住用户要求的顺序和筛选。用 `defaultSort` 和 `defaultFilters` 设置初始状态。如果要自己保存它们，例如用于可分享的链接或保存的视图，请传入 `sort` 和 `filters`，并监听 `onSort` 和 `onFilter`。

### 由服务器排序和筛选时 {#when-your-server-sorts-and-filters}

分页或有成千上万行时，表格只有其中一部分行，无法排序或筛选。这时不要传 `value`：表格会按你给出的样子显示 `rows`，并告诉你用户想要什么。

```tsx file=src/ServerOrders.tsx
import { DataTable, type Column, type Filters, type Sort } from '@najimu/ui/react';
import { useState } from 'react';

type Order = { id: string; customer: string; total: number };

const COLUMNS: Column<Order>[] = [
  {
    id: 'customer',
    title: 'Customer',
    sortable: true,
    filter: 'text',
    cell: ({ customer }) => customer,
  },
  {
    id: 'total',
    title: 'Total',
    sortable: true,
    filter: 'number',
    end: true,
    cell: ({ total }) => `$${total}`,
  },
];

type Props = { load: (sort: Sort | null, filters: Filters) => Order[] };

export default function ServerOrders({ load }: Props) {
  const [sort, setSort] = useState<Sort | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  return (
    <DataTable
      label="Orders"
      columns={COLUMNS}
      rows={load(sort, filters)}
      sort={sort}
      onSort={setSort}
      filters={filters}
      onFilter={setFilters}
    />
  );
}
```

`sortRows` 和 `filterRows` 是把同样的规则做成的函数，用于由其他组件显示的行，例如 `DataGrid` 或列表。

使用 `onSelect` 时，务必用 `selectLabel` 为每一行的复选框命名。在其他页选中的行会保留在 `selected` 中。

对于日期、金额等应保持在一行的短值，请给列加上 `nowrap`。空间不足时，表格会横向滚动。

### 合计、详情与可隐藏的列 {#totals-details-and-hidden-columns}

```tsx file=src/Invoices.tsx live
import { DataTable, type Column } from '@najimu/ui/react';

type Invoice = { id: string; customer: string; total: number; day: string; note: string };

const INVOICES: Invoice[] = [
  { id: '88', customer: 'Aoi Tanaka', total: 48, day: '2026-12-18', note: 'Paid by card.' },
  { id: '89', customer: 'Ben Okafor', total: 12, day: '2026-12-20', note: 'Sent twice.' },
  { id: '90', customer: 'Chloé Martin', total: 96, day: '2026-12-22', note: 'Paid in cash.' },
];

const COLUMNS: Column<Invoice>[] = [
  { id: 'customer', title: 'Customer', cell: ({ customer }) => customer },
  { id: 'day', title: 'Day', nowrap: true, hideable: true, cell: ({ day }) => day },
  {
    id: 'total',
    title: 'Total',
    end: true,
    cell: ({ total }) => `$${total}`,
    total: (rows) => `$${rows.reduce((sum, { total }) => sum + total, 0)}`,
  },
];

export default function Invoices() {
  return (
    <DataTable
      label="Invoices"
      columns={COLUMNS}
      rows={INVOICES}
      details={({ note }) => note}
      detailsLabel={({ customer }) => `Details of ${customer}`}
    />
  );
}
```

- 在列上写 `total` 会添加最后一行。它得到的是符合筛选的行。如果只加载了部分行，请使用服务器计算的数值
- `details` 会在每行前加一个按钮，在该行下方展开更多内容。它只在行展开时调用，因此也可以放置自行获取内容的组件
- `showFirst={20}` 开始只显示长表格的前 20 行，按下方的按钮再显示 20 行。排序、筛选和 `total` 仍然针对全部行，
  而全选的复选框只选中已显示的行
- 在列上写 `hideable` 会在表格上方添加选择列的按钮。要记住选择，请自己保存 `hidden` 并监听 `onHide`

### 表格的分页 {#pages-of-a-table}

行已全部加载的表格，可以用 `pageSize` 分页。排序、筛选和 `total` 针对所有行，改变顺序或筛选后会回到第一页。全选框只选择当前页的行，在其他页选中的行保持选中。

```tsx file=src/Customers.tsx live
import { Button, DataTable, Link, type Column } from '@najimu/ui/react';
import { useState } from 'react';

type Customer = { id: number; name: string; orders: number };

const CUSTOMERS: Customer[] = Array.from({ length: 23 }, (_, at) => ({
  id: at + 1,
  name: `Customer ${at + 1}`,
  orders: (at * 7) % 12,
}));

export default function Customers() {
  const [writing, setWriting] = useState('');
  const columns: Column<Customer>[] = [
    {
      id: 'name',
      title: 'Name',
      sortable: true,
      value: ({ name }) => name,
      cell: ({ id, name }) => <Link href={`#customer-${id}`}>{name}</Link>,
    },
    {
      id: 'orders',
      title: 'Orders',
      sortable: true,
      end: true,
      value: ({ orders }) => orders,
      cell: ({ orders }) => orders,
    },
    {
      id: 'write',
      title: 'Message',
      cell: ({ name }) => (
        <Button size="s" aria-label={`Write to ${name}`} onClick={() => setWriting(name)}>
          Write
        </Button>
      ),
    },
  ];
  return (
    <>
      <DataTable label="Customers" columns={columns} rows={CUSTOMERS} pageSize={5} />
      <p>{writing === '' ? 'No message yet.' : `A message to ${writing}`}</p>
    </>
  );
}
```

- `cell` 可以绘制任何内容。要从某一行打开内容时，在单元格中放一个 `Link` 或 `Button`：它有名称，也能用键盘操作，而点击整行则做不到
- 行的 `id` 可以是数字。在 `selected`、`onSelect`、`expanded` 和 `onExpand` 中，它是文本，如 `'12'`
- 由服务器分页时，省略 `pageSize`，传入一页的行，并在表格下方放置 [`Pagination`](./navigation.md#pages-of-a-long-list)

### 行数很多的表格 {#long-tables}

`DataTable` 超过 200 行时，页面上只有看得见的部分附近的行，因此有几千行也很流畅。无论是随页面滚动，还是在你自己的滚动框里滚动，都能正常工作，也不需要指定行高。排序、筛选、`total` 和全选框都针对全部行，打印时也会输出全部行。

- 浏览器的查找找不到不在页面上的行。请给列加上 `filter`
- 离得很远的行回来时会重新绘制。单元格或 `details` 自己保存的内容（例如输入框里的文字）会丢失，请保存在应用里。最后获得焦点的那一行会保留
- `wholeUpTo` 决定多少行以内全部放在页面上。`wholeUpTo={1000}` 表示 1,000 行以内全部放置，`wholeUpTo={Infinity}` 表示始终放置所有行，`wholeUpTo={0}` 则表示行数再少也只放看得见的部分附近的行
- 一打开就自动打印的页面，请传 `wholeUpTo={Infinity}`
- 服务器输出的 HTML 包含全部行，以便没有脚本的页面也能阅读。有几千行时，请在浏览器中加载或分页

### 手机上的表格 {#tables-on-a-phone}

在宽度不超过 760px 的窗口中，作为行名称的列至少保留窗口宽度的五分之一（4.5 到 10 个字，即 `4.5em` 到 `10em`），较长的名称会换行。其他列横向滚动时，这一列始终可见。`Table`、`DataTable` 和 `DataGrid` 都会自动这样做。

- 在 `Table` 中，对象是单元格为 `<th scope="row">` 的第一列。有合并单元格（`rowSpan`、`colSpan`）的表格中，宽度相同，但这一列会随着滚动
- 如果名称都很短（例如订单号），`DataTable` 和 `DataGrid` 的这一列只需名称所需的宽度。`Table` 的这一列仍保持上述宽度：要变窄，请给 `<th>` 加上 `style={{ minWidth: 0 }}`

- `Table` 设置 `narrow="stack"` 后不会横向滚动：表格自身的宽度小于 640px 时，一行的单元格会上下排列。在每个 `<td>` 上用 `data-label` 写出列名，它会显示在值的前面

在空间较小的面板中，给 `Table` 加上 `compact` 可以降低行高。在触摸屏上仍与其他表格的行高相同，方便点按行中的链接。

`TableSection` 是下面这些行的标题。每个分区使用单独的 `<tbody>`，并把 `TableSection` 作为第一行。

```tsx file=src/Sections.tsx live
import { Table, TableSection } from '@najimu/ui/react';

export default function Sections() {
  return (
    <Table label="Prices">
      <thead>
        <tr>
          <th scope="col">Item</th>
          <th scope="col">Price</th>
        </tr>
      </thead>
      <tbody>
        <TableSection columns={2}>Coffee</TableSection>
        <tr>
          <th scope="row">Espresso</th>
          <td>$3</td>
        </tr>
        <tr>
          <th scope="row">Latte</th>
          <td>$4</td>
        </tr>
      </tbody>
      <tbody>
        <TableSection columns={2}>Cake</TableSection>
        <tr>
          <th scope="row">Lemon cake</th>
          <td>$5</td>
        </tr>
      </tbody>
    </Table>
  );
}
```

<!-- props: DataTable Column Sort Table TableSection -->

## 可以编辑的表格（DataGrid） {#a-table-to-edit}

`DataGrid` 是像电子表格一样使用的表格。方向键在单元格之间移动。按 Enter、F2、双击，或者直接输入文字，都可以编辑单元格。Enter 保留修改并移到下方，Tab 保留修改并移到旁边，Escape 放弃修改。

```tsx file=src/StockGrid.tsx live=240
import { DataGrid, type GridColumn } from '@najimu/dashboard/react';
import { useState } from 'react';

type Item = { id: string; name: string; count: string; price: string };

const columns: GridColumn<Item>[] = [
  { id: 'name', title: 'Name', value: ({ name }) => name, edit: 'text' },
  { id: 'count', title: 'Count', value: ({ count }) => count, edit: 'number', end: true },
  { id: 'price', title: 'Price', value: ({ price }) => price, edit: 'number', end: true },
  {
    id: 'total',
    title: 'Total',
    value: ({ count, price }) => String(Number(count) * Number(price)),
    end: true,
  },
];

export default function StockGrid() {
  const [rows, setRows] = useState<Item[]>([
    { id: 'a', name: 'Coffee beans', count: '12', price: '8' },
    { id: 'b', name: 'Paper filters', count: '40', price: '3' },
    { id: 'c', name: 'Milk', count: '6', price: '2' },
  ]);
  return (
    <DataGrid
      label="Stock"
      columns={columns}
      rows={rows}
      onEdit={(row, column, value) => {
        // A count that is not a number is not kept
        if (column !== 'name' && !/^\d+$/.test(value)) return;
        setRows(rows.map((other) => (other.id === row.id ? { ...other, [column]: value } : other)));
      }}
    />
  );
}
```

列用 `edit` 说明单元格如何编辑：`'text'`、`'number'`，或 `[{ id, title }]` 形式的选项列表。没有 `edit` 的列，单元格只能读，例如合计。值都是字符串。`onEdit` 会收到新的值，由应用的代码检查后放进行里。没有放进行里的值不会保留。

只需要显示、排序和选择行时，用 `DataTable`。使用中文等输入法时，先按 Enter 或 F2 再输入：直接在单元格上输入的词不会开始编辑。

列加上 `sortable` 后，标题变成按钮，按下会调用 `onSort`。由应用的代码对行排序，并用 `sort` 说明排序方式。`DataGrid` 不会自动排序，否则正在编辑的行会跳走。传入 `onAdd` 后，下方会出现添加一行的按钮：把新行放进 `rows`，它就会获得焦点。

<!-- props: DataGrid GridColumn -->

## 一件东西的信息（DataList） {#facts-about-one-thing}

```tsx file=src/Customer.tsx live
import { DataList, Link } from '@najimu/ui/react';

export default function Customer() {
  return (
    <DataList
      items={[
        { name: 'Name', value: 'Aoi Tanaka' },
        { name: 'Email', value: <Link href="mailto:aoi@example.com">aoi@example.com</Link> },
        { name: 'Orders', value: '12' },
      ]}
    />
  );
}
```

<!-- props: DataList -->

## 文件夹（Tree） {#folders}

```tsx file=src/Files.tsx live
import { FolderIcon } from '@najimu/icons/react';
import { Tree, type TreeItem } from '@najimu/ui/react';
import { useState } from 'react';

const FILES: TreeItem[] = [
  {
    id: 'photos',
    title: 'Photos',
    icon: <FolderIcon />,
    children: [
      { id: 'shop', title: 'shop.jpg' },
      { id: 'team', title: 'team.jpg' },
    ],
  },
  { id: 'prices', title: 'prices.pdf' },
];

export default function Files() {
  const [expanded, setExpanded] = useState(['photos']);
  const [selected, setSelected] = useState<string>();
  return (
    <Tree
      label="Files"
      items={FILES}
      expanded={expanded}
      onExpand={setExpanded}
      selected={selected}
      onSelect={setSelected}
    />
  );
}
```

向右键打开文件夹，向左键关闭，输入字母会跳到下一个以它开头的项目。
Enter 和空格与点击该行相同：选中该行，如果是文件夹则展开或折叠。

项目可以使用与 `NavList` 相同的内容：`href` 让标题成为链接，`mark` 是行尾属于该行的部分，`actions` 是其后的按钮。加上 `section: true` 后，标题会成为
`children` 上方的小标题。

```tsx nocheck
const items: TreeItem[] = [
  {
    id: 'reports',
    title: 'Reports',
    section: true,
    children: [
      { id: 'july', title: 'July', href: '/july', mark: <Badge>New</Badge>, actions: <JulyMenu /> },
    ],
  },
];
```

在行上按 Enter 会打开链接，按 Tab 会从该行移到它的按钮。方向键会跳过小标题。使用鼠标时，只显示所指的行上的按钮。

加上 `collapsible: true` 的小标题可以像文件夹一样展开和折叠。如果 `expanded` 中没有它的 `id`，就以折叠状态开始。这时方向键会移到小标题上，它也可以有
`actions`。`label` 代替标题绘制，例如把搜索到的部分加粗；`name` 是屏幕阅读器读出的行名称。

要给每行加上菜单，请把 `menu` 传给树。它只为打开菜单的那一行调用，比在几千行的 `actions` 中各放一个 `Menu` 轻得多。带 `menu: false` 的项目没有按钮。

```tsx nocheck
<Tree
  label="Reports"
  items={items}
  expanded={expanded}
  onExpand={setExpanded}
  menu={(item) => <MenuItem title="Rename" onClick={() => rename(item.id)} />}
/>
```

菜单里只能放项目。如果还想放运行某个操作的按钮或它的结果，请同时传入 `panel`：它显示在项目上方，用方向键和 Tab 可以走遍全部内容。要用快捷键打开，请把 `menuOpen` 设为某一行的 `id`；设为 `true` 时，会在焦点所在的行打开，没有时则在已选的行打开。

```tsx nocheck
const [menuOpen, setMenuOpen] = useState<string | true>();

<Tree
  label="Parts"
  items={items}
  expanded={expanded}
  onExpand={setExpanded}
  panel={(item, close) => <TestRun id={item.id} onDone={close} />}
  menu={(item) => <MenuItem title="Rename" onClick={() => rename(item.id)} />}
  menuOpen={menuOpen}
  onMenuToggle={setMenuOpen}
/>;
```

要自己绘制行的内容，请用 `children`。在行上按 Enter 会按下其中第一个链接或按钮。有几千个项目也没问题：先显示看得见的部分，其余随后补上，所以浏览器的查找也能找到全部项目。

显示的行超过 2,000 行时，为了保持流畅，页面上只有看得见的部分附近的行。其余的行用浏览器的查找找不到，打印时也不会出现，请为树加一个筛选栏。按键可以到达所有行，用 `selected` 选中的行也始终在页面上。在 `DragArea` 中，无论有多少行，都会全部放在页面上。如果绘制一行很慢，或者应用在指针每次移动时都重新绘制树，请调低这个数，例如 `wholeUpTo={100}`。使用 `wholeUpTo={Infinity}` 时，始终放置所有行。

<!-- props: Tree TreeItem TreeRow -->

### 打开时才获取内容的文件夹 {#folders-that-are-fetched-when-they-are-opened}

`onExpand` 会收到所打开文件夹的 id，可以在这时获取它的内容。还没有获取过的文件夹要传入 `children: []`，否则无法打开。内容到达之前给项目传入
`loading`，没有获取到时传入 `error`。文字显示在打开的文件夹里，位于已有内容的下方。

```tsx file=src/Storage.tsx live
import { Tree, type TreeItem } from '@najimu/ui/react';
import { useState } from 'react';

// In your app: a request to your server
const fetchFolder = (id: string): Promise<TreeItem[]> =>
  new Promise((resolve, reject) => {
    const files = [{ id: `${id}/july`, title: 'july.pdf' }];
    setTimeout(() => (id === 'bills' ? reject(new Error('No answer')) : resolve(files)), 1000);
  });

export default function Storage() {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [folders, setFolders] = useState<TreeItem[]>([
    { id: 'reports', title: 'Reports', children: [] },
    { id: 'bills', title: 'Bills', children: [] },
  ]);
  const change = (id: string, to: Partial<TreeItem>) =>
    setFolders((all) => all.map((one) => (one.id === id ? { ...one, ...to } : one)));
  const load = async (id: string) => {
    change(id, { loading: true, error: undefined });
    try {
      change(id, { loading: false, children: await fetchFolder(id) });
    } catch {
      change(id, { loading: false, error: 'The folder could not be loaded.' });
    }
  };
  return (
    <Tree
      label="Files"
      items={folders}
      expanded={expanded}
      onExpand={(next, id) => {
        setExpanded(next);
        const folder = folders.find((one) => one.id === id);
        if (next.includes(id) && folder?.children?.length === 0) void load(id);
      }}
      onRetryItem={(id) => void load(id)}
    />
  );
}
```

方向键可以移到显示 `error` 的那一行，在那里按 Enter 会调用 `onRetryItem`。重试时这一行会消失，所以焦点会回到文件夹。`Tree` 自己的 `loading` 和
`error` 用于最上面一层。

## 列表，以及分批加载的项目 {#a-list-and-items-that-come-part-by-part}

`List` 把同一类项目从上到下排列。给它 `onLoadMore`，当列表末尾进入视野时，它就会请求下一批：

```tsx file=src/OrderList.tsx
import { Empty, List } from '@najimu/ui/react';
import { useState } from 'react';

type Order = { id: string; customer: string };
type Page = { orders: Order[]; next: string | undefined };
type Props = { first: Page; load: (next: string) => Promise<Page> };

export default function OrderList({ first, load }: Props) {
  const [orders, setOrders] = useState(first.orders);
  const [next, setNext] = useState(first.next);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function more() {
    if (next === undefined || loading) return;
    setLoading(true);
    setError(undefined);
    try {
      const page = await load(next);
      setOrders((now) => [...now, ...page.orders]);
      setNext(page.next);
    } catch {
      setError('The orders did not load.');
    }
    setLoading(false);
  }

  return (
    <List
      label="Orders"
      items={orders}
      loading={loading}
      error={error}
      onRetry={more}
      onLoadMore={next === undefined ? undefined : more}
      noMore="No more orders"
      empty={<Empty>No orders yet.</Empty>}
    >
      {({ customer }) => customer}
    </List>
  );
}
```

`DataTable` 和 `VirtualList` 接受同样的 props：

| props        | 用途                                                         |
| ------------ | ------------------------------------------------------------ |
| `onLoadMore` | 还有更多。最后一批到达后请省略                               |
| `more`       | `'scroll'` 在末尾自动请求，`'button'` 显示一个用来请求的按钮 |
| `loading`    | 下一批正在加载：`true`，或你自己的说法                       |
| `error`      | 没有加载成功的原因。有 `onRetry` 时会出现重试按钮            |
| `noMore`     | 没有更多时，在末尾显示的文字                                 |

组件遵循以下规则：

- 加载中和加载失败时，已有的项目都会保留。加载中的提示和失败的原因显示在末尾
- 还没有项目时，`loading` 显示几个项目的轮廓，`error` 会代替 `empty`
- 很快到达的一批，中间不会显示加载图标
- 一批没有填满窗口时，会接着请求下一批，直到窗口填满或没有更多
- 屏幕阅读器会读出正在加载，以及到达了多少个项目

自动加载会让用户永远到不了列表后面的内容。后面有页脚或链接时，请用 `more="button"`：按钮会保持焦点，键盘可以从原来的位置继续。

请把已经到达的项目保存在显示它们的组件之外，放在页面的状态或缓存里。这样，用户从某个项目返回时，列表会立刻恢复原来的长度，浏览器也会回到原来滚动的位置。

只有一部分行的表格无法排序或筛选：请[交给服务器](#when-your-server-sorts-and-filters)，并在顺序或筛选改变时从第一批重新开始。

### 行里的按钮（List） {#buttons-in-the-rows}

`actions` 在每一行末端放按钮或 `Menu`。长文字会换行，按钮仍留在末端。`SortableList` 也可以使用。请在按钮的名称里写上所在行的名称，让屏幕阅读器能够区分。

```tsx file=src/Tasks.tsx live
import { TrashIcon } from '@najimu/icons/react';
import { IconButton, List } from '@najimu/ui/react';
import { useState } from 'react';

export default function Tasks() {
  const [tasks, setTasks] = useState([
    {
      id: 'a',
      title: 'Water the plants on the balcony, and those at the window of the kitchen too',
    },
    { id: 'b', title: 'Buy milk' },
  ]);
  return (
    <List
      label="Tasks"
      items={tasks}
      actions={({ id, title }) => (
        <IconButton
          icon={<TrashIcon />}
          label={`Delete ${title}`}
          onClick={() => setTasks(tasks.filter((task) => task.id !== id))}
        />
      )}
    >
      {({ title }) => title}
    </List>
  );
}
```

<!-- props: List -->

### 可以按的行（RowButton） {#rows-to-press}

`RowButton` 是整行都可以按的行，用于页面、图层、评论等。它与所在位置同宽，写在其中的内容是第二行。

```tsx file=src/Pages.tsx live
import { FileIcon, TrashIcon } from '@najimu/icons/react';
import { IconButton, List, RowButton } from '@najimu/ui/react';
import { useState } from 'react';

const PAGES = [
  { id: 'cover', title: 'Cover', changed: 'Changed today' },
  { id: 'prices', title: 'Prices for the summer', changed: 'Changed yesterday' },
  { id: 'contact', title: 'How to find us', changed: 'Changed in May' },
];

export default function Pages() {
  const [current, setCurrent] = useState('cover');
  return (
    <List label="Pages" items={PAGES}>
      {({ id, title, changed }) => (
        <RowButton
          icon={<FileIcon />}
          title={title}
          current={id === current}
          onClick={() => setCurrent(id)}
          actions={<IconButton icon={<TrashIcon />} label={`Delete ${title}`} />}
        >
          {changed}
        </RowButton>
      )}
    </List>
  );
}
```

- `current` 标出当前显示的那一项，`pressed` 用于再按一次之前保持开启的项。屏幕阅读器都会读出
- `actions` 是行末尾的独立按钮，按它们不算按下这一行
- 较长的标题会换行。加上 `truncate` 后以省略号结尾，完整内容在工具提示中
- 较窄的面板使用 `size="s"`。用手指操作时，行仍然较高
- 通往其他页面的行是链接，请使用 [`NavList`](./navigation.md)

<!-- props: RowButton -->

## 成千上万行（VirtualList） {#thousands-of-rows}

`VirtualList` 只绘制看得见的部分。所有行高度相同。

```tsx file=src/VisitLog.tsx live
import { VirtualList } from '@najimu/ui/react';

const VISITS = Array.from({ length: 10_000 }, (_, index) => ({ id: String(index + 1) }));

export default function VisitLog() {
  return (
    <VirtualList label="Visits" items={VISITS} itemHeight={32} height={200}>
      {({ id }) => <>Visit {id}</>}
    </VirtualList>
  );
}
```

浏览器的查找功能找不到没有绘制的行，请提供一个用于筛选的 `SearchField`。少于几百行时，普通列表更好。

<!-- props: VirtualList -->

## 用户自己的顺序（SortableList） {#an-order-of-the-users-own}

```tsx file=src/Playlist.tsx live
import { SortableList } from '@najimu/ui/react';
import { useState } from 'react';

export default function Playlist() {
  const [songs, setSongs] = useState([
    { id: 'a', title: 'Morning' },
    { id: 'b', title: 'Rain' },
    { id: 'c', title: 'Harbor' },
  ]);
  return <SortableList label="Songs" items={songs} onOrder={setSongs} />;
}
```

移动项目有三种方式：拖动手柄；在手柄上按方向键；或按一下手柄，再使用出现的两个按钮。

<!-- props: SortableList -->

## 分列排放的卡片（Board） {#cards-in-columns}

`Board` 把卡片分列显示，例如按状态划分的任务。卡片在应用的状态里是一个列表，每张卡片写明所在列的 id。同一列的卡片按列表中的顺序排列。

```tsx file=src/TaskBoard.tsx live=280
import { Board } from '@najimu/dashboard/react';
import { useState } from 'react';

const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing' },
  { id: 'done', title: 'Done' },
];

export default function TaskBoard() {
  const [tasks, setTasks] = useState([
    { id: 'a', title: 'Write the plan', column: 'todo' },
    { id: 'b', title: 'Book a room', column: 'todo' },
    { id: 'c', title: 'Invite the team', column: 'doing' },
  ]);
  return <Board label="Tasks" columns={columns} items={tasks} onMove={setTasks} />;
}
```

移动卡片有三种方式：拖动手柄；在手柄上按方向键；或按一下手柄，再使用出现的按钮。左右方向键把卡片移到相邻的列。`onMove` 会收到全部卡片，其中被移动的那张已在新位置。第二个参数说明哪张卡片移到了哪里，可用来发送给服务器。除标题外还想显示别的内容时，用 `children` 绘制卡片。在较窄的地方，各列会上下排列。

`footer` 在每一列的卡片下方放置内容，例如添加卡片的按钮；`actions` 在列标题旁放置内容，例如 `Menu`。

<!-- props: Board BoardColumn -->

## 标签 {#tags}

```tsx file=src/Filters.tsx live
import { Tags } from '@najimu/ui/react';
import { useState } from 'react';

export default function Filters() {
  const [filters, setFilters] = useState([
    { id: 'paid', title: 'Paid' },
    { id: 'week', title: 'This week' },
  ]);
  return (
    <Tags
      label="Filters"
      items={filters}
      onRemove={(id) => setFilters((all) => all.filter((filter) => filter.id !== id))}
    />
  );
}
```

没有 `onRemove` 时只用于显示。带 `tone` 的项会用和 `Badge` 一样的颜色，用于表示状态的标签。只有一个时，请使用 [`Badge`](./feedback.md#a-state-in-a-word)。

<!-- props: Tags -->

## 人、代码和按键（Avatar、CodeBlock、Kbd） {#people-code-and-keys}

```tsx file=src/Small.tsx live
import { Avatar, Code, CodeBlock, Kbd, Stack } from '@najimu/ui/react';

export default function Small() {
  return (
    <Stack>
      <Stack row gap="s">
        <Avatar name="Aoi Tanaka" isNamed /> Aoi Tanaka
      </Stack>
      <p>
        Press <Kbd>Esc</Kbd> to close, or call <Code>close()</Code>.
      </p>
      <CodeBlock label="Install">bun add @najimu/ui</CodeBlock>
    </Stack>
  );
}
```

没有图片的 `Avatar` 会显示名字的首字母。使用 `isNamed` 时，屏幕阅读器会跳过它，因为名字就在旁边。`CodeBlock` 原样显示代码，不带颜色。

<!-- props: Avatar CodeBlock Kbd Code -->

## 多个人（AvatarGroup） {#several-people}

`AvatarGroup` 在很小的地方显示多个人。超过 `max` 的部分显示为数字，屏幕阅读器会用文字读出。图片无法加载的 `Avatar` 显示名字的首字母，
`square` 用于团队或项目。

```tsx file=src/Team.tsx live
import { Avatar, AvatarGroup, Stack } from '@najimu/ui/react';

const people = [
  { name: 'Aoi Tanaka' },
  { name: 'Ben Okafor' },
  { name: 'Chloé Martin' },
  { name: 'Dai Nguyen' },
  { name: 'Eva Novak' },
];

export default function Team() {
  return (
    <Stack row>
      <Avatar name="Design team" square />
      <AvatarGroup label="Members" people={people} max={3} />
    </Stack>
  );
}
```

<!-- props: AvatarGroup -->

## 重要的数字（Stat） {#numbers-that-matter}

`Stat` 显示一个数字，连同它的名称和变化。`value` 按读者所在国家的格式书写。`trend` 的箭头不会被读出，所以方向要用 `change` 的文字说明。
上升不一定是好事：用 `tone` 表明变化是好是坏。

```tsx file=src/Today.tsx live
import { Card, Grid, Stat } from '@najimu/ui/react';

export default function Today() {
  return (
    <Grid>
      <Card>
        <Stat
          label="Orders today"
          value="1,204"
          change="12% more than yesterday"
          trend="up"
          tone="success"
        />
      </Card>
      <Card>
        <Stat
          label="Failed payments"
          value="18"
          change="5 more than yesterday"
          trend="up"
          tone="danger"
        />
      </Card>
    </Grid>
  );
}
```

`size="l"` 用于整个页面最重要的那一个数字。`before` 把之前的数字以更小、更浅的字显示在前面，中间有一个箭头。`size` 和 `before` 也可以单独使用。
在窄屏幕上，现在的数字会换到下一行。屏幕阅读器会连同“之前”和“现在”读出两个数字。

```tsx file=src/LeadTime.tsx live
import { Stat } from '@najimu/ui/react';

export default function LeadTime() {
  return (
    <Stat
      size="l"
      label="Time from the first commit to the release"
      before="3.6 hours"
      value="11.5 hours"
      change="Three times as long"
      tone="danger"
    />
  );
}
```

<!-- props: Stat -->

## 发生了什么，以及何时发生（Timeline） {#what-happened-and-when}

`Timeline` 是沿着一条线列出已发生事件的有序列表。`tone` 和 `icon` 是给眼睛看的，所以同样的意思也要写在 `title` 中。
`RelativeTime` 用距离现在多久来表示一个时刻，措辞随语言而定，指向它时显示准确的时间。传入 `now` 时从那个时刻算起，服务器与浏览器写出的内容相同；
不传则跟随时钟。

```tsx file=src/OrderHistory.tsx live
import { Timeline, TimelineItem } from '@najimu/dashboard/react';
import { RelativeTime } from '@najimu/ui/react';

const now = '2026-12-22T12:00:00Z';

export default function OrderHistory() {
  return (
    <Timeline label="History of the order">
      <TimelineItem
        title="Order received"
        time={<RelativeTime date="2026-12-20T09:12:00Z" now={now} />}
      />
      <TimelineItem title="Paid" time={<RelativeTime date="2026-12-20T09:13:00Z" now={now} />}>
        By card ending in 4242.
      </TimelineItem>
      <TimelineItem
        title="Sent"
        time={<RelativeTime date="2026-12-22T11:20:00Z" now={now} />}
        tone="accent"
      />
    </Timeline>
  );
}
```

<!-- props: Timeline TimelineItem RelativeTime -->

## 大量事件（EventTimeline） {#many-events}

`EventTimeline` 适用于数百个事件：一行代表一小时，也可以用 `unit` 改为一天或一周。同一行的事件是并排的圆点，按下该行即可展开，用文字显示。没有
事件的小时、日期或星期合并为一行。

```tsx file=src/ShopEvents.tsx live
import {
  EventTimeline,
  type EventKind,
  type EventPeriod,
  type TimelineEvent,
} from '@najimu/dashboard/react';

const kinds: EventKind[] = [
  { key: 'deploy', label: 'Deploy', tone: 'accent' },
  { key: 'alert', label: 'Alert', tone: 'danger' },
  { key: 'fix', label: 'Fixed', tone: 'success', shape: 'ring' },
];
const events: TimelineEvent[] = [
  { id: '1', at: '2026-12-22T08:05', title: 'Release 4.2 is out', kind: 'deploy' },
  { id: '2', at: '2026-12-22T09:38', title: 'Slow answers', kind: 'alert' },
  {
    id: '3',
    at: '2026-12-22T09:40',
    title: 'The shop does not answer',
    detail: 'All 12 servers.',
    kind: 'alert',
    size: 'l',
  },
  { id: '4', at: '2026-12-22T11:20', title: 'The shop answers', kind: 'fix', size: 'l' },
  { id: '5', at: '2026-12-22T17:45', title: 'Release 4.3 is out', kind: 'deploy' },
];
const periods: EventPeriod[] = [
  { id: 'outage', label: 'Outage', start: '2026-12-22T09:40', end: '2026-12-22T11:20' },
];

export default function ShopEvents() {
  return (
    <EventTimeline label="Events of the shop" events={events} kinds={kinds} periods={periods} />
  );
}
```

- `kinds` 为事件的种类命名，并指定颜色，以及实心圆点还是圆环（`ring`）。名称显示在各行上方，以及展开的行中的每个事件旁。`size` 可以让圆点
  变大；请在 `title` 中写明原因
- `periods` 是持续一段时间的情况，例如故障：行旁边会显示色带，在开始和结束的行显示名称。同时发生的时段并排显示；先后发生的时段在同一列，短而相近的看起来会连在一起。没有 `end` 的时段表示仍在
  继续
- 时间与 `Schedule` 一样，按墙上时钟显示的写法 `2026-12-22T09:30`，不带时区。请先转换为读者所在地或事件发生地的时间再传入
- 一行最多画 60 个圆点，优先画大的，并写出剩余数量。行末的数字和展开的行包含全部事件
- 传入 `from` 和 `to` 时，两端没有事件的时间也会显示。没有事件的行不能展开
- 内容没有变化时请传入同一个数组，这样不会在每次绘制时重新计算各行

要从今天往回读时，用 `newestFirst` 把最新的放在最上面。跨越好几个月时，可以让一行代表一周。`note` 在行末显示简短的文字，例如该行内容的合计。

```tsx file=src/Jobs.tsx live
import { EventTimeline, type EventSpan, type TimelineEvent } from '@najimu/dashboard/react';

const jobs: TimelineEvent[] = [
  { id: '1', at: '2026-12-08', title: 'Release 4.1 is out' },
  { id: '2', at: '2026-12-15T10:20', title: 'The tests fail', size: 'l' },
  { id: '3', at: '2026-12-17T09:05', title: 'The tests pass' },
  { id: '4', at: '2026-12-23', title: 'Release 4.2 is out' },
];
const redHours: Record<string, number> = { '2026-12-14': 46.8 };

function note({ start }: EventSpan) {
  const hours = redHours[start.slice(0, 10)];
  return hours === undefined ? null : `Red ${hours} h`;
}

export default function Jobs() {
  return (
    <EventTimeline
      label="Jobs"
      events={jobs}
      unit="week"
      weekStart={1}
      newestFirst
      open={1}
      note={note}
    />
  );
}
```

- `note` 会收到该行的 `start`、`end` 和 `events`。没有事件的行也会调用它，这样的行可能长达数周。它也可以返回 `Badge`，但不要放可以按的东西：
  行本身就是按钮
- `open` 让一些行一开始就展开，在没有脚本的页面中也是如此。`open={1}` 是从上往下第一个有事件的行；使用 `newestFirst` 时就是最新的一行。
  要展开其他行，请传入函数：`open={({ start }) => start.startsWith('2026-12-14')}`。之后由读者自己展开和收起
- 一周的第一天按读者所在国家的习惯。在 `note` 中按周查找数值时，请设置 `weekStart`，让所有人看到的星期都一致

<!-- props: EventTimeline TimelineEvent EventKind EventPeriod EventSpan -->

## 搜索和筛选（FilterBar） {#searching-and-filtering}

`FilterBar` 也可以筛选表格以外的内容：列表、卡片页面、地图。`fields` 的每一项都有一个按钮，生效的条件列在下方，可以逐个移除，`count` 说明还剩多少。
`SearchField` 放在它的内容中。

```tsx file=src/FindOrders.tsx live=360
import {
  FilterBar,
  filterRows,
  List,
  SearchField,
  Stack,
  type FilterField,
  type Filters,
} from '@najimu/ui/react';
import { useState } from 'react';

type Order = { id: string; customer: string; status: string; total: number; day: string };

const ORDERS: Order[] = [
  { id: '1041', customer: 'Ada Park', status: 'open', total: 120, day: '2026-12-21' },
  { id: '1040', customer: 'Ben Ito', status: 'sent', total: 45, day: '2026-12-20' },
  { id: '1039', customer: 'Cho Lee', status: 'open', total: 80, day: '2026-12-18' },
];

const FIELDS: FilterField[] = [
  {
    id: 'status',
    title: 'Status',
    filter: [
      { id: 'open', title: 'Open', count: 2 },
      { id: 'sent', title: 'Sent', count: 1 },
    ],
  },
  { id: 'total', title: 'Total', filter: 'number' },
  { id: 'day', title: 'Day', filter: 'date' },
];

const COLUMNS = [
  { id: 'customer', value: (order: Order) => order.customer },
  { id: 'status', value: (order: Order) => order.status },
  { id: 'total', value: (order: Order) => order.total },
  { id: 'day', value: (order: Order) => order.day },
];

export default function Orders() {
  const [filters, setFilters] = useState<Filters>({ status: { values: ['open'] } });
  const [text, setText] = useState('');
  const orders = filterRows(ORDERS, COLUMNS, { ...filters, customer: { text } });
  return (
    <Stack>
      <FilterBar fields={FIELDS} filters={filters} onFilter={setFilters} count={orders.length}>
        <SearchField
          aria-label="Find a customer"
          placeholder="Find a customer"
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
        />
      </FilterBar>
      <List label="Orders" items={orders}>
        {({ customer, total }) => `${customer}: $${total}`}
      </List>
    </Stack>
  );
}
```

- 筛选由 `filterRows` 完成，与 `DataTable` 相同。页面上没有全部数据时，请把 `filters` 发送到服务器
- `DataTable` 可以使用同样的 `filters`。这时表格会显示数量，请省略 `count`
- `filter` 是 `"text"`、`"number"`、`"date"`，或可勾选的选项。选项超过 10 个时会有查找框
- 在窄于 480 像素的地方，所有条件合并到一个按钮，从底部打开面板

<!-- props: FilterBar FilterField FilterOption -->

### 输入时的建议（SearchBox） {#suggestions-while-typing}

`SearchBox` 会建议要搜索的内容。按 Enter 时，无论列表中是否有，都会用输入的文字搜索。只能从列表中选择时，请用
[`ComboBox`](./choosing.md#find-by-typing)。

```tsx file=src/ShopSearch.tsx live=260
import { SearchBox, Stack, type ListItem } from '@najimu/ui/react';
import { useState } from 'react';

const SUGGESTIONS: ListItem[] = [
  { id: 'sencha', title: 'Sencha', group: 'Searched before' },
  { id: 'green', title: 'Green tea', group: 'Categories' },
  { id: 'pots', title: 'Teapots', group: 'Categories' },
];

export default function ShopSearch() {
  const [asked, setAsked] = useState('');
  return (
    <Stack>
      <SearchBox aria-label="Search the shop" items={SUGGESTIONS} onSubmit={setAsked} />
      {asked === '' ? null : <span>Results for {asked}</span>}
    </Stack>
  );
}
```

`onChoose` 会收到所选的建议，例如用来打开它的页面。从服务器获取建议时，`onSearch`、`loading`、`error` 和 `onRetry` 的用法与 `ComboBox` 相同。

<!-- props: SearchBox -->

## 搜索的词（Highlight） {#words-that-were-searched-for}

`Highlight` 在文字中标出搜索的词，不区分大小写。

```tsx file=src/Results.tsx live
import { Highlight, Stack } from '@najimu/ui/react';

const titles = ['Button with an icon', 'Buttons joined together', 'Radio button'];

export default function Results() {
  return (
    <Stack gap="s">
      {titles.map((title) => (
        <span key={title}>
          <Highlight query="button">{title}</Highlight>
        </span>
      ))}
    </Stack>
  );
}
```

<!-- props: Highlight -->

<!-- translated from: 38b6dbe25fdd -->
