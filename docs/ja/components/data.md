# データ（Data）

このページのコードには、`@najimu/ui` のほかに `@najimu/dashboard` も要ります。[パッケージ](../install.md#packages)を見てください。

- 行と列: `Table`。並べ替え、絞り込み、行の選択があるなら `DataTable`
- 一覧の絞り込みと、検索の欄: [`FilterBar` と `SearchBox`](#searching-and-filtering)
- 1 つのものについての項目と値: `DataList`
- 入れ子のもの: `Tree`
- 縦に並べる項目。少しずつ読み込むときも: `List`
- 何千もの行: `VirtualList`
- 表計算のように使う表: `DataGrid`
- 使う人が決める順番: `SortableList`。自分で作った要素なら [`DragArea`](./drag-and-drop.md)
- 列から列へ動かすカード: `Board`
- 付いている短い言葉: `Tags`
- 起きたことが数件なら `Timeline`。数百件を時間、日、週ごとに見せるなら `EventTimeline`

## 表 {#tables}

`Table` は、HTML と同じように行を受け取ります。行の名前になる最初のセルは `<th scope="row">` にします。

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

`DataTable` は行をデータで受け取ります。列に `value` を渡すと、表がその値で行を並べ替え、絞り込みます。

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

### 並べ替えと絞り込み {#sorting-and-filtering}

`sortable` を付けると、列の見出しがその列で並べ替えるボタンになります。`filter` を付けると、見出しの横に、その列の絞り込みを開くボタンが出ます。`filter` に書けるものは次のとおりです。

| `filter`          | 使う人が入れるもの                 | 列の `value`                              |
| ----------------- | ---------------------------------- | ----------------------------------------- |
| `'text'`          | 言葉。すべてを含む行が残る         | 文字                                      |
| `'number'`        | 最小、最大、またはその両方         | 数                                        |
| `'date'`          | 最初の日、最後の日、またはその両方 | `2026-12-22` の形の日。時刻が続いてもよい |
| `'select'`        | 行にある値のうちのいくつか         | 文字                                      |
| `[{ id, title }]` | 自分で名前を付けた選択肢のいくつか | 選択肢の `id`                             |

表は次の決まりで動きます。

- 数は大きさの順に並ぶ。文字はその言語の順に並び、`file2` は `file10` より前に来る
- 値が同じ行は、渡した順番のまま並ぶ。値のない行は昇順でも降順でも最後に来る
- 範囲の端は範囲に入る。最小が 3 なら、3 の行は残る
- 文字の絞り込みは大文字と小文字、全角と半角、アクセント記号、ひらがなとカタカナを区別しない
- すべての列の絞り込みに合う行だけが残る。表の下に、残った行の数と、絞り込みをやめるボタンが出る。スクリーンリーダーは残った数と新しい並び順を読み上げる
- 「すべて選ぶ」は表示されている行を選ぶ。選んだ行は絞り込みで隠れているあいだも選んだまま残る

並び順の言語は `locale` で決まり、渡さなければプロバイダーの言語になります。漢字の名前は読みの順には並びません。読みの順が要るときは、`value` にかなの読みを渡し、名前は `cell` で表示します。

使う人が求めた並び順と絞り込みは、表が覚えています。最初の状態は `defaultSort` と `defaultFilters` で決めます。共有できるリンクや保存した表示のために自分で持つなら、`sort` と `filters` を渡し、`onSort` と `onFilter` で受け取ります。

### サーバーで並べ替えと絞り込みをするとき {#when-your-server-sorts-and-filters}

ページを分けるときや行が何千もあるときは、表が持つのは行の一部だけなので、表は並べ替えも絞り込みもできません。そのときは `value` を渡しません。表は `rows` を渡したとおりに表示し、使う人が何を求めたかをアプリに知らせます。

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

`sortRows` と `filterRows` は同じ決まりを関数にしたものです。`DataGrid` やリストのように、ほかの部品で表示する行に使えます。

`onSelect` を渡すなら、必ず `selectLabel` で行ごとのチェックボックスに名前を付けてください。ほかのページで選んだ行は、`selected` に
残ります。

日付や金額のように、短くて 1 行のままにしたい列には `nowrap` を付けます。入りきらないときは表が横にスクロールします。

### 合計、詳しい内容、隠せる列 {#totals-details-and-hidden-columns}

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

- 列に `total` を付けると、最後に合計の行が付きます。絞り込みに合う行を受け取ります。行の一部しか無いときは、
  サーバーで数えた値を出してください
- `details` を渡すと、各行の先頭にボタンが付き、行の下に詳しい内容が開きます。行が開いている間だけ呼ばれるので、中身を取ってくる部品も置けます
- `showFirst={20}` を渡すと、初めは 20 行だけを出し、下のボタンで 20 行ずつ増やせます。並べ替え、絞り込み、`total` は、出していない行も含めた全部の行にかかります。
  全部を選ぶチェックボックスで選ばれるのは、出ている行だけです
- 列に `hideable` を付けると、表の上に、出す列を選ぶボタンが付きます。選んだ列を覚えておくなら、`hidden` を自分で持ち、`onHide` で受け取ります

### 表のページ送り {#pages-of-a-table}

行が全部そろっている表は、`pageSize` でページに分けられます。並べ替え、絞り込み、`total` は全部の行にかかり、並び順や絞り込みを変えると最初のページに戻ります。全部を選ぶチェックボックスが選ぶのは、出ているページの行です。ほかのページで選んだ行は、選んだままです。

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

- `cell` には何でも描けます。行から何かを開くときは、セルに `Link` か `Button` を置きます。名前が付き、キーボードでも使えます。行全体を押せるようにすると、どちらもできません
- 行の `id` は数でもかまいません。`selected`、`onSelect`、`expanded`、`onExpand` では、`'12'` のような文字になります
- ページをサーバーが分けるときは、`pageSize` を書かずに 1 ページ分の行を渡し、表の下に [`Pagination`](./navigation.md#pages-of-a-long-list) を置きます

### 行の多い表 {#long-tables}

`DataTable` は、行が 200 を超えると、見えている所の近くの行だけをページに置きます。何千行あっても速さは変わりません。ページごとスクロールする場合も、アプリが用意した枠の中でスクロールする場合も同じように動き、行の高さを渡す必要はありません。並べ替え、絞り込み、`total`、全部を選ぶチェックボックスは、全部の行にかかります。印刷にも全部の行が出ます。

- ブラウザーの検索では、ページに置いていない行は見つかりません。列に `filter` を付けてください
- 遠く離れた行は、戻ってきたときに描き直します。セルや `details` が自分で持っている内容（入力欄に打った文字など）は消えるので、アプリで持ってください。最後にフォーカスがあった行は残ります
- 何行までなら全部を置くかは、`wholeUpTo` で決めます。`wholeUpTo={1000}` なら 1,000 行まで、`wholeUpTo={Infinity}` なら何行でも、全部を置きます。`wholeUpTo={0}` なら、行が少なくても見えている所の近くだけを置きます
- 開くと同時に自分で印刷するページでは、`wholeUpTo={Infinity}` を渡してください
- サーバーが出す HTML には、全部の行が入ります。スクリプトの無いページでも読めるようにするためです。何千行もあるときは、ブラウザーで読み込むか、ページに分けてください

### スマホで見る表 {#tables-on-a-phone}

幅が 760px 以下のウィンドウでは、行の名前の列に、少なくともウィンドウの幅の5 分の 1（4.5〜10 文字分、`4.5em`〜`10em`）を残します。長い名前は折り返します。ほかの列を横にスクロールしている間も、この列は見えたままです。`Table`、`DataTable`、`DataGrid` のどれも、設定しなくてもこう動きます。

- `Table` では、セルが `<th scope="row">` になっている最初の列が対象です。セルを結合した表（`rowSpan`、`colSpan`）では、幅は同じですが、スクロールすると一緒に動きます
- 注文番号のように短い名前だけなら、`DataTable` と `DataGrid` の列は名前に要る幅で足ります。`Table` では短くてもこの幅になるので、狭くするには `<th>` に `style={{ minWidth: 0 }}` を付けてください

- `Table` に `narrow="stack"` を付けると、横には動きません。表の幅が 640px を切ると、行のセルが縦に積まれます。それぞれの `<td>` に列の名前を `data-label` で書くと、値の前に出ます

場所の少ないパネルに置く `Table` には、`compact` を付けると行が低くなります。タッチの画面では、行の中のリンクを押せるように、ほかの表と同じ高さのままです。

`TableSection` は、下に続く行をまとめる見出しです。区切りごとに `<tbody>` を分け、その最初の行に置きます。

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

## 編集できる表（DataGrid） {#a-table-to-edit}

`DataGrid` は表計算のように使う表です。矢印キーでセルからセルへ動きます。Enter、F2、ダブルクリックのどれか、または文字を打つだけでセルを編集できます。Enter で変更を確定して下のセルへ、Tab で確定して隣のセルへ動き、Escape で変更を取り消します。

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

セルの編集のしかたは列の `edit` で決めます。`'text'`、`'number'`、`[{ id, title }]` の形の選択肢の一覧のどれかです。`edit` のない列のセルは合計のように読むだけになります。値は文字列です。`onEdit` に新しい値が渡されるので、アプリのコードで値を確かめてから行に入れます。行に入れなかった値は残りません。

見せて、並べ替えて、行を選ぶだけなら `DataTable` を使います。日本語などの入力方式を使うときは、Enter か F2 を押してから入力します。セルの上でそのまま打った言葉では編集が始まりません。

列に `sortable` を付けると、題名がボタンになり、押すと `onSort` が呼ばれます。行の並べ替えはアプリのコードでして、今の並び方を `sort` に渡します。編集中の行が別の場所へ飛ばないように、`DataGrid` は自分では並べ替えません。`onAdd` を渡すと、行を足すボタンが下に出ます。新しい行を `rows` に入れると、そこへフォーカスが移ります。

<!-- props: DataGrid GridColumn -->

## 1 つのものの項目と値（DataList） {#facts-about-one-thing}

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

## フォルダ（Tree） {#folders}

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

右の矢印でフォルダが開き、左の矢印で閉じます。文字を打つと、その文字で始まる次の項目に移ります。
Enter と Space は、行を押したときと同じです。行を選び、フォルダなら開け閉めします。

項目には `NavList` と同じ物を渡せます。`href` で題がリンクになり、`mark` は行の終わりに出る行の一部、`actions` はその後に並ぶボタンです。
`section: true` を付けると、題が `children` の上の小さい見出しになります。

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

行で Enter を押すとリンクが開き、Tab で行からボタンへ移ります。矢印キーは見出しを飛ばします。マウスでは、乗せている行のボタンだけが見えます。

`collapsible: true` を付けた見出しは、フォルダと同じように開け閉めできます。`expanded` に `id` が無ければ、閉じた状態で始まります。矢印キーで
見出しに移れるようになり、`actions` も付けられます。`label` は題の代わりに描く物で、検索に合った部分を太字にするときなどに使います。`name` は、
読み上げソフトが読む行の名前です。

行ごとにメニューを付けるには、木に `menu` を渡します。メニューを開いた行の分だけ呼ばれるので、何千行もの `actions` に `Menu` を置くよりずっと
軽くなります。`menu: false` の項目には、ボタンが付きません。

```tsx nocheck
<Tree
  label="Reports"
  items={items}
  expanded={expanded}
  onExpand={setExpanded}
  menu={(item) => <MenuItem title="Rename" onClick={() => rename(item.id)} />}
/>
```

メニューに入れられるのは項目だけです。何かを動かすボタンや、その結果も出したいときは、`panel` も渡します。項目の上に出て、矢印キーと Tab で
全部を回れます。ショートカットから開くには、`menuOpen` に行の `id` を渡します。`true` を渡すと、フォーカスのある行か、無ければ選んだ行で開きます。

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

行の中身を自分で描くときは `children` を使います。行で Enter を押すと、中の最初のリンクかボタンが押されます。項目は何千あってもかまいません。見える分を先に出し、残りをすぐ後から足すので、ブラウザーの検索でも全部見つかります。

開いている行が 2,000 を超えると、速さを保つために、見えている所の近くの行だけをページに置きます。残りの行は、ブラウザーの検索でも印刷でも出ないので、絞り込む欄を付けてください。キーではどの行にも行けて、`selected` で選んだ行はいつもページにあります。`DragArea` の中では、何行あっても全部を置きます。行を描くのが重いときや、ポインターを動かすたびに木を描き直すアプリでは、`wholeUpTo={100}` のように、この数を下げてください。`wholeUpTo={Infinity}` なら、いつも全部を置きます。

<!-- props: Tree TreeItem TreeRow -->

### 開いたときに中身を取ってくるフォルダ {#folders-that-are-fetched-when-they-are-opened}

`onExpand` には開いたフォルダの id が渡るので、そのときに中身を取ってこられます。まだ取ってきていないフォルダには `children: []` を渡します。
渡さないと、そのフォルダは開けません。中身が届くまでは項目に `loading` を、届かなかったときは `error` を渡します。言葉は開いたフォルダの中に出ます。
すでに中身があれば、その下に出ます。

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

`error` の行へは矢印キーで行けて、そこで Enter を押すと `onRetryItem` が呼ばれます。やり直すとこの行は消えるので、フォーカスはフォルダに戻ります。
`Tree` 自身の `loading` と `error` は、いちばん上の段のためのものです。

## リストと、少しずつ読み込む項目 {#a-list-and-items-that-come-part-by-part}

`List` は同じ種類の項目を縦に並べます。`onLoadMore` を渡すと、リストの終わりが見えたときに次の分を求めます。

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

`DataTable` と `VirtualList` も、次の同じ props を受け取ります。

| props        | 使いみち                                                           |
| ------------ | ------------------------------------------------------------------ |
| `onLoadMore` | 続きがあることを示す。最後の分が届いたら渡さない                   |
| `more`       | `'scroll'` は終わりで自動で求める。`'button'` は求めるボタンを出す |
| `loading`    | 次の分を読み込んでいる。`true` か、それを伝える自分の言葉          |
| `error`      | 読み込めなかった理由。`onRetry` があると、やり直すボタンが出る     |
| `noMore`     | 続きがないときに、終わりに出す言葉                                 |

部品は次の決まりで動きます。

- 読み込み中も失敗したときも、すでにある項目は残る。読み込み中の表示と失敗の理由は終わりに出る
- 項目がまだないとき、`loading` では項目の形が出る。`error` があると `empty` の代わりにそれが出る
- すぐに届いた分では、スピナーを出さない
- 届いた分で画面が埋まらなければ、次の分を求める。画面が埋まるか、続きがなくなるまで続ける
- スクリーンリーダーは、読み込み中であることと、届いた項目の数を読み上げる

自動で読み込むと、使う人はリストのあとにあるものへたどり着けません。フッターやリンクが続くときは `more="button"` にします。ボタンはフォーカスを持ったままなので、キーボードでもその場所から続けられます。

届いた項目は、表示する部品の外（ページの状態かキャッシュ）に持っておきます。そうすると、使う人が項目から戻ってきたときにリストがすぐ元の長さになり、ブラウザーがスクロールの位置を戻します。

行の一部しか持たない表は、並べ替えも絞り込みもできません。[サーバーに任せ](#when-your-server-sorts-and-filters)、並び順や絞り込みが変わったら最初の分から読み直します。

### 行の中のボタン（List） {#buttons-in-the-rows}

`actions` で、行の右端にボタンや `Menu` を置けます。文が長いと折り返し、ボタンは右端に残ります。`SortableList` でも使えます。スクリーンリーダーで区別できるように、ボタンの名前には行の名前を入れてください。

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

### 押せる行（RowButton） {#rows-to-press}

`RowButton` は、全体を押せる行です。ページ、レイヤー、コメントなどに使います。幅は置いた場所いっぱいで、中に書いたものが 2 行目になります。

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

- いま表示しているものには `current` を、もう一度押すまでオンのままにするものには `pressed` を付けます。どちらも読み上げで伝わります
- `actions` には、行の終わりに置く別のボタンを渡します。このボタンを押しても、行を押したことにはなりません
- 長い題名は次の行に続きます。`truncate` を付けると「…」で終わり、全体はツールチップに出ます
- 狭いパネルでは `size="s"` を使います。指で使う画面では、行は高めのままです
- ほかのページへ移る行はリンクです。[`NavList`](./navigation.md) を使ってください

<!-- props: RowButton -->

## 何千もの行（VirtualList） {#thousands-of-rows}

`VirtualList` は見えている行だけを描きます。行の高さはどれも同じです。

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

描いていない行は、ブラウザーの検索では見つかりません。絞り込みのための `SearchField` を付けてください。数百行までなら、ふつうの一覧のほうが
よいです。

<!-- props: VirtualList -->

## 自分で決める順番（SortableList） {#an-order-of-the-users-own}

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

動かし方は 3 つあります。持ち手をドラッグする、持ち手の上で矢印キーを押す、持ち手を押して出てくる 2 つのボタンを使う、のどれかです。

<!-- props: SortableList -->

## 列に並べたカード（Board） {#cards-in-columns}

`Board` は状態ごとに分けたタスクのように、カードを列に並べて見せます。カードはアプリの状態に 1 つの一覧として持ち、それぞれに列の id を書きます。同じ列のカードは一覧の順に並びます。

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

カードの動かし方は 3 つあります。持ち手をドラッグする、持ち手の上で矢印キーを押す、持ち手を押して出てくるボタンを使う、のどれかです。左右の矢印キーは隣の列へ動かします。`onMove` には、動かしたカードを新しい場所に置いた全部のカードが渡されます。2 つ目の引数は、どのカードがどこへ動いたかです。サーバーに送るときに使います。タイトルのほかにも見せたいときは `children` でカードを描きます。幅の狭い場所では列が縦に並びます。

`footer` では、それぞれの列のカードの下に、カードを足すボタンなどを置けます。`actions` では、列の題名の横に `Menu` などを置けます。

<!-- props: Board BoardColumn -->

## タグ {#tags}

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

`onRemove` が無ければ、タグは表示されるだけです。`tone` を付けた項目は `Badge` と同じ色になります。状態を表すラベルに使ってください。1 つだけなら [`Badge`](./feedback.md#a-state-in-a-word) を使ってください。

<!-- props: Tags -->

## 人、コード、キー（Avatar、CodeBlock、Kbd） {#people-code-and-keys}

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

写真の無い `Avatar` には、名前の頭文字が出ます。隣に名前があるときは `isNamed` を付けると、読み上げソフトが `Avatar` を飛ばします。`CodeBlock` は、コードを
色を付けずにそのまま見せます。

<!-- props: Avatar CodeBlock Kbd Code -->

## 何人かの人（AvatarGroup） {#several-people}

`AvatarGroup` は何人かを狭い所に並べます。`max` を超えた分は数になり、読み上げソフトには言葉で伝わります。写真を読み込めなかった `Avatar` には
頭文字が出ます。`square` はチームやプロジェクトに使います。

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

## 大事な数字（Stat） {#numbers-that-matter}

`Stat` は数字を 1 つ、名前と変化と一緒に見せます。`value` は読む人の国の書き方で書きます。`trend` の矢印は読み上げないので、向きは `change` の
言葉で伝えます。増えるのがいつも良いとは限らないので、変化が良いか悪いかは `tone` で伝えます。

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

`size="l"` はページの主役になる 1 つの数字に使います。`before` を渡すと、前の数字が手前に小さく薄く出て、間に矢印が入ります。`size` と `before` は
片方だけでも使えます。狭い画面では今の数字が次の行に折り返します。読み上げソフトには、2 つの数字が「前」「今」の言葉と一緒に伝わります。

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

## 起きたことと、その時刻（Timeline） {#what-happened-and-when}

`Timeline` は起きたことを線に沿って並べる、順序のあるリストです。`tone` と `icon` は目で見るためのものなので、同じことを `title` の言葉でも伝えます。
`RelativeTime` はある時刻を今からどれだけ離れているかで書きます。言葉はその言語のもので、指すと正確な日時が出ます。`now` を渡すとその時刻から数え、
サーバーとブラウザーが同じ文字を書きます。渡さないと時計に合わせて変わります。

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

## 多くの出来事（EventTimeline） {#many-events}

`EventTimeline` は数百件の出来事に使います。1 行が 1 時間を表し、`unit` で 1 日か 1 週間にもできます。行の中の出来事は横に並ぶ点になり、行を
押すと開いて言葉で出ます。何も起きなかった時間や日や週は 1 行にまとまります。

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

- `kinds` で出来事の種類に名前を付け、色と、点か輪（`ring`）かを決めます。名前は行の上と、開いた行のそれぞれの出来事に出ます。`size` で点を
  大きくできます。大きくした理由は `title` に書いてください
- `periods` には、障害のようにしばらく続いたことを渡します。行の横に帯が出て、始まりと終わりの行に名前が出ます。同じ時間に重なる期間は横に
  並びます。重ならない期間は同じ列に入り、短くて近いものはつながって見えます。`end` の無い期間はまだ続いています
- 時刻は `Schedule` と同じく、壁の時計が示すとおりに `2026-12-22T09:30` と書きます。タイムゾーンは持ちません。読む人のいる場所か、出来事の
  あった場所の時刻に直してから渡してください
- 1 行に描く点は 60 個までで、大きいものを優先し、残りの数を書きます。行の端の件数と、開いた行には全部が入ります
- `from` と `to` を渡すと、両端の静かな時間も出ます。何も起きなかった行は開きません
- 中身が変わらない間は同じ配列を渡してください。描くたびに行を計算し直さずに済みます

今日からさかのぼって読むなら、`newestFirst` で新しいものを上にします。何か月分もあるときは、1 行を 1 週間にできます。`note` は、行の中身の
合計のような短い言葉を行の右端に出します。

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

- `note` は行の `start` と `end` と `events` を受け取ります。何も起きなかった行でも呼ばれ、その行は何週間分にもなることがあります。`Badge`
  も返せますが、行そのものがボタンなので、押せるものは入れないでください
- `open` を渡すと、最初から開いた行ができます。スクリプトの無いページでも開いています。`open={1}` は、何かが起きた行のうちいちばん上の行です。
  `newestFirst` なら最新の行になります。ほかの行は `open={({ start }) => start.startsWith('2026-12-14')}` のように関数で選びます。そのあとは
  読む人が開け閉めします
- 週の始まりは、読む人の国の習慣に合わせます。`note` で週ごとの値を引くときは `weekStart` を決めて、誰が見ても同じ週になるようにしてください

<!-- props: EventTimeline TimelineEvent EventKind EventPeriod EventSpan -->

## 検索と絞り込み（FilterBar） {#searching-and-filtering}

`FilterBar` は、一覧、カードのページ、地図など、表でないものも絞り込めます。`fields` の 1 つずつにボタンが付き、効いている条件は下に並んで、
1 つずつ外せます。残った数は `count` で伝えます。`SearchField` は中に入れてください。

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

- 絞り込みは、`DataTable` と同じ `filterRows` でします。ページに全部は無いときは、`filters` をサーバーに送ってください
- `DataTable` にも同じ `filters` を渡せます。そのときは表が件数を出すので、`count` は省いてください
- `filter` は `"text"`、`"number"`、`"date"` か、印を付けて選ぶ選択肢です。選択肢が 10 を超えると、探す欄が付きます
- 480 ピクセルより狭い場所では、全部が 1 つのボタンにまとまり、下から出るシートで開きます

<!-- props: FilterBar FilterField FilterOption -->

### 打っている間の候補（SearchBox） {#suggestions-while-typing}

`SearchBox` は、検索する言葉の候補を出します。Enter を押すと、一覧にあってもなくても、打った言葉で検索します。一覧からだけ選んでもらうなら
[`ComboBox`](./choosing.md#find-by-typing) を使ってください。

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

`onChoose` には候補そのものが届くので、そのページを開くこともできます。候補をサーバーで探すときの `onSearch`、`loading`、`error`、`onRetry` は、`ComboBox` と
同じです。

<!-- props: SearchBox -->

## 検索した言葉（Highlight） {#words-that-were-searched-for}

`Highlight` は文の中の検索した言葉に印を付けます。大文字と小文字は区別しません。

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
