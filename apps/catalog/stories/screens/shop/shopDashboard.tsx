/** @jsxImportSource #jsx */
import { Dashboard } from '@najimu/dashboard/preact';
import { PencilIcon, PrinterIcon, ReloadIcon } from '@najimu/icons';
import {
  Button,
  ButtonLink,
  DateRangePicker,
  Empty,
  Heading,
  Menu,
  MenuItem,
  Notice,
  Stack,
  Toasts,
  ToolButton,
  UiProvider,
  useToast,
  type DateRange,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { translated } from '../../shared/language';
import { Orders } from './orders';
import { ShopFrame } from './shopFrame';
import { lastDays, lengthOf, thisMonth, TODAY, type Period } from './shopNumbers';
import { isShopPage, TITLES, type ShopPage } from './shopPages';
import { WIDGETS } from './widgetList';

/** What the app keeps for a person: which widgets, in which order, how large. Never their titles. */
type Placed = { id: string; width?: number; height?: number };

const placed = (id: string): Placed => {
  const { width = 1, height = 1 } = WIDGETS[id] ?? {};
  return { id, width, height };
};
const FIRST: readonly Placed[] = [
  'revenue',
  'orders',
  'visits',
  'returns',
  'days',
  'sources',
  'hours',
  'products',
].map(placed);

const PRESETS = [
  { label: 'Last 7 days', value: lastDays(7) },
  { label: 'Last 30 days', value: lastDays(30) },
  { label: 'This month', value: thisMonth() },
  { label: 'Last 90 days', value: lastDays(90) },
];

/** While a date is being typed there is no whole period: the numbers stay those of the last one. */
function usePeriod(first: Period) {
  const [typed, setTyped] = useState<DateRange>(first);
  const [period, setPeriod] = useState(first);
  const change = (range: DateRange): void => {
    setTyped(range);
    const { start, end } = range;
    if (start !== undefined && end !== undefined && lengthOf({ start, end }) > 0)
      setPeriod({ start, end });
  };
  return { typed, period, change };
}

export type ShopAppProps = { page?: ShopPage; editing?: boolean };

function Overview({ isEditing: isFirstEditing }: { isEditing: boolean }) {
  const toast = useToast();
  const { typed, period, change } = usePeriod(lastDays(30));
  // An app saves this for each person, in `localStorage` or on its server
  const [widgets, setWidgets] = useState(FIRST);
  const [isEditing, setIsEditing] = useState(isFirstEditing);
  const items = widgets.flatMap((one) => {
    const known = WIDGETS[one.id];
    if (known === undefined) return [];
    const { title, titleHidden = false } = known;
    return [{ ...one, title: translated(title), titleHidden }];
  });
  const left = Object.keys(WIDGETS).filter((id) => !widgets.some((one) => one.id === id));
  const save = (next: readonly Placed[]): void => {
    setWidgets(next.map(({ id, width = 1, height = 1 }) => ({ id, width, height })));
    if (next.length < widgets.length)
      toast(translated('The widget is removed.'), {
        action: { label: translated('Undo'), onClick: () => setWidgets(widgets) },
      });
  };
  const add = (
    <Menu label="Add a widget">
      {left.map((id) => (
        <MenuItem
          key={id}
          title={WIDGETS[id]?.title ?? id}
          onClick={() => setWidgets((all) => [...all, placed(id)])}
        />
      ))}
    </Menu>
  );
  return (
    <Stack gap="xl">
      <Stack row align="between">
        <Heading level={1}>How the shop is doing</Heading>
        <Stack row>
          <DateRangePicker
            value={typed}
            onChange={change}
            presets={PRESETS}
            max={TODAY}
            today={TODAY}
          />
          {isEditing && left.length > 0 ? add : null}
          {isEditing ? <Button onClick={() => setWidgets(FIRST)}>Start over</Button> : null}
          <Button
            emphasis={isEditing ? 'strong' : 'normal'}
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? null : <PencilIcon />}
            {isEditing ? 'Done' : 'Arrange'}
          </Button>
        </Stack>
      </Stack>
      <Notice tone="danger" actions={<ButtonLink href="/orders">See the orders</ButtonLink>}>
        One order is late.
      </Notice>
      <Dashboard
        label={translated('Overview')}
        items={items}
        editing={isEditing}
        onChange={save}
        empty={<Empty title="No widgets yet">Add the first one.</Empty>}
      >
        {({ id }) => WIDGETS[id]?.draw(period)}
      </Dashboard>
    </Stack>
  );
}

/** The app of a small shop: a dashboard that each person arranges, and the orders of the day. */
export function ShopApp({ page: first = '/', editing = false }: ShopAppProps) {
  const [page, setPage] = useState<ShopPage>(first);
  const go = (href: string): void => {
    if (isShopPage(href)) setPage(href);
  };
  const tools = (
    <>
      <ToolButton icon={<PrinterIcon />} label="Print the list" />
      <ToolButton icon={<ReloadIcon />} label="Load again" />
    </>
  );
  return (
    <UiProvider navigate={go}>
      <Toasts>
        <ShopFrame page={page} onPage={setPage} tools={page === '/orders' ? tools : undefined}>
          {page === '/' ? <Overview isEditing={editing} /> : null}
          {page === '/orders' ? <Orders /> : null}
          {page === '/' || page === '/orders' ? null : (
            <Stack>
              <Heading level={1}>{TITLES[page]}</Heading>
              <Empty title="This page is not in the sample">
                Overview and Orders have a screen of their own.
              </Empty>
            </Stack>
          )}
        </ShopFrame>
      </Toasts>
    </UiProvider>
  );
}
