/** @jsxImportSource #jsx */
import {
  BagIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckIcon,
  HomeIcon,
  PlusIcon,
  PrinterIcon,
  ReceiptIcon,
  ReloadIcon,
  SettingsIcon,
  UserIcon,
} from '@najimu/icons';
import {
  AppLayout,
  Avatar,
  Button,
  Card,
  Empty,
  Heading,
  IconButton,
  Muted,
  NavList,
  type NavEntry,
  Sidebar,
  Stack,
  ToggleButton,
  ToolButton,
  ToolSeparator,
  UiProvider,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { GOODS, type Good } from './goods';
import { PAPERS, type Paper } from './papers';
import { Picture } from './picture';

import s from './orders.module.css';

type Order = {
  id: string;
  who: string;
  lines: readonly (readonly [Good, number])[];
  sum: string;
  note?: string;
};
type Pickup = { id: string; time: string; what: string; left: string; at: number; isLate?: true };

/** The time in the story is 12:40. `at` is how far along the day, from 9:00 to 18:00, in percent. */
const NOW = { time: '12:40', at: 40.7 };
const PICKUPS: readonly Pickup[] = [
  { id: 'late', time: 'Late', what: 'Promised for yesterday', left: '', at: 0, isLate: true },
  { id: 'parcel', time: '14:00', what: 'Parcel pickup', left: 'in 1 h 20 min', at: 55.6 },
  { id: 'shop', time: '15:00', what: 'Collected at the shop', left: 'in 2 h 20 min', at: 66.7 },
  { id: 'post', time: '16:00', what: 'Post pickup', left: 'in 3 h 20 min', at: 77.8 },
];
const ORDERS: Readonly<Record<string, readonly Order[]>> = {
  late: [
    {
      id: 'A-2033',
      who: 'Kimura Store',
      lines: [['cup', 12]],
      sum: '¥21,600',
      note: 'With 12 bags that have the name of the store',
    },
  ],
  parcel: [
    { id: 'A-2036', who: 'Forest Library Café', lines: [['blend', 10]], sum: '¥22,000' },
    {
      id: 'A-2038',
      who: 'Haruka Sato',
      lines: [
        ['blend', 1],
        ['dark', 1],
        ['filter', 1],
      ],
      sum: '¥3,820',
      note: 'Medium grind',
    },
    {
      id: 'A-2039',
      who: 'Café Subaru',
      lines: [
        ['blend', 4],
        ['filter', 2],
      ],
      sum: '¥9,880',
    },
    { id: 'A-2041', who: 'Aoi Nakamura', lines: [['gift', 1]], sum: '¥4,200' },
  ],
  shop: [{ id: 'A-2040', who: 'Ken Hayashi', lines: [['dripper', 1]], sum: '¥2,750' }],
  post: [
    { id: 'A-2037', who: 'Minami Takahashi', lines: [['filter', 1]], sum: '¥540' },
    { id: 'A-2042', who: 'Makoto Inoue', lines: [['dark', 1]], sum: '¥1,080', note: 'Whole beans' },
  ],
};

const PAGES: readonly NavEntry[] = [
  { title: 'Today', href: '#today', icon: <HomeIcon /> },
  {
    id: 'shop',
    title: 'Shop',
    section: true,
    items: [
      { title: 'Orders', href: '#orders', icon: <ReceiptIcon />, count: 7, current: true },
      {
        id: 'products',
        title: 'Products',
        icon: <BagIcon />,
        items: [
          { title: 'Coffee beans', href: '#beans' },
          { title: 'Cups and tools', href: '#tools' },
        ],
      },
      { title: 'Customers', href: '#customers', icon: <UserIcon /> },
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers',
    section: true,
    items: [
      { title: 'Sales', href: '#sales', icon: <ChartBarIcon /> },
      { title: 'Calendar', href: '#calendar', icon: <CalendarIcon /> },
    ],
  },
];

function Row({ order, packed, onPack }: { order: Order; packed: boolean; onPack: () => void }) {
  return (
    <li className={packed ? `${s['row']} ${s['is-packed']}` : s['row']}>
      <div className={s['main']}>
        <strong className={s['who']}>{order.who}</strong>
        <ul className={s['lines']}>
          {order.lines.map(([good, count]) => (
            <li key={good}>
              <span>{GOODS[good].name}</span> <b>×{count}</b>
            </li>
          ))}
        </ul>
        {order.note === undefined ? null : <p className={s['note']}>{order.note}</p>}
      </div>
      <div className={s['pictures']}>
        {order.lines.map(([good]) => (
          <Picture key={good} of={good} />
        ))}
      </div>
      <div className={s['sum']}>
        {order.sum}
        <Muted>{order.id}</Muted>
      </div>
      <ToggleButton
        className={s['pack']}
        pressed={packed}
        onChange={onPack}
        aria-label={`Pack: ${order.who}`}
      >
        {packed ? <CheckIcon /> : null}
        <span>Pack</span>
      </ToggleButton>
    </li>
  );
}

/** The day as one line: what was handed over, now, and the pickups to come. */
function Day({ gone }: { gone: ReadonlySet<string> }) {
  return (
    <ol className={s['day']} aria-label="Today">
      <li className={s['now']} style={{ insetInlineStart: `${NOW.at}%` }}>
        {NOW.time}
      </li>
      {PICKUPS.filter((pickup) => pickup.isLate !== true).map((pickup) => {
        const isGone = gone.has(pickup.id);
        return (
          <li
            key={pickup.id}
            className={isGone ? `${s['stop']} ${s['is-gone']}` : s['stop']}
            style={{ insetInlineStart: `${pickup.at}%` }}
          >
            <b>{pickup.time}</b>
            <span>{pickup.what}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** What has to leave the shop today, in the order in which it is picked up. */
export function OrdersApp({ paper = 'middle' }: { paper?: Paper }) {
  const [packed, setPacked] = useState<ReadonlySet<string>>(new Set(['A-2036']));
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string): void => {
    const next = new Set(packed);
    if (!next.delete(id)) next.add(id);
    setPacked(next);
  };
  const open = PICKUPS.filter((pickup) => !gone.has(pickup.id));
  const waiting = open.flatMap((pickup) => ORDERS[pickup.id] ?? []);
  const left = waiting.filter((order) => !packed.has(order.id)).length;
  return (
    <UiProvider page={false} tokens={PAPERS[paper]}>
      <AppLayout
        title="Orders"
        defaultNavWidth={270}
        width="l"
        actions={
          <>
            <ToolButton icon={<PrinterIcon />} label="Print the list" />
            <ToolButton icon={<ReloadIcon />} label="Load again" />
            <ToolSeparator />
            <Avatar name="Yu Komachi" />
          </>
        }
        nav={
          <Sidebar
            search
            searchKey="/"
            title={
              <span className={s['shop']}>
                <span className={s['sign']}>
                  <BagIcon />
                </span>
                Komachi Coffee
              </span>
            }
            actions={<IconButton icon={<SettingsIcon />} label="Settings" />}
          >
            <NavList label="Pages" collapsible items={PAGES} />
          </Sidebar>
        }
      >
        <Stack gap="l">
          <Stack row align="between">
            <div className={s['top']}>
              <Heading level={1}>
                <span>Still to pack today:</span> {left}
              </Heading>
              <Muted>Next is the parcel pickup at 14:00, in 1 h 20 min</Muted>
            </div>
            <Button emphasis="strong">
              <PlusIcon />
              Add an order
            </Button>
          </Stack>
          <Day gone={gone} />
          {open.length === 0 ? <Empty>Everything has left the shop.</Empty> : null}
          {open.map((pickup) => {
            const orders = ORDERS[pickup.id] ?? [];
            const isReady = orders.every((order) => packed.has(order.id));
            return (
              <Card key={pickup.id} className={s['group']}>
                <div className={s['when']}>
                  <h2 className={pickup.isLate === true ? s['is-late'] : undefined}>
                    {pickup.time}
                  </h2>
                  <p>{pickup.what}</p>
                  {pickup.left === '' ? null : <Muted>{pickup.left}</Muted>}
                  {isReady ? (
                    <Button
                      emphasis="strong"
                      onClick={() => setGone(new Set([...gone, pickup.id]))}
                      aria-label={`Hand over: ${pickup.what}`}
                    >
                      Hand over
                    </Button>
                  ) : (
                    <Button aria-label={`Print the labels: ${pickup.what}`}>
                      <PrinterIcon />
                      <span>Print the labels</span>
                    </Button>
                  )}
                </div>
                <ul className={s['rows']}>
                  {orders.map((order) => (
                    <Row
                      key={order.id}
                      order={order}
                      packed={packed.has(order.id)}
                      onPack={() => toggle(order.id)}
                    />
                  ))}
                </ul>
              </Card>
            );
          })}
        </Stack>
      </AppLayout>
    </UiProvider>
  );
}
