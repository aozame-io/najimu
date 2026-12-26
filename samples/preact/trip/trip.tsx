/** @jsxImportSource preact */
/** The plan of a trip, for a phone first: its three pages are at the bottom there, and at the side in a wide window. */
import { DonutChart } from '@najimu/charts/preact';
import { Timeline, TimelineItem } from '@najimu/dashboard/preact';
import { BagIcon, CalendarIcon, CreditCardIcon } from '@najimu/icons/preact';
import {
  AppLayout,
  BottomNav,
  Card,
  Grid,
  Heading,
  Muted,
  NavList,
  Stack,
  Stat,
  TabPanel,
  Tabs,
} from '@najimu/ui/preact';
import { useEffect, useState } from 'preact/hooks';

import { yen } from '../../shared/numbers';
import { useLang, useTexts } from '../shown';
import { Packing } from './packing';
import { TRIP_TEXTS, type DayId, type PageId } from './texts';

const DAYS = ['fri', 'sat', 'sun'] as const;
const PAGES = [
  { id: 'plan', icon: <CalendarIcon /> },
  { id: 'packing', icon: <BagIcon /> },
  { id: 'budget', icon: <CreditCardIcon /> },
] as const;
const COSTS = [24_000, 9600, 14_000, 4400];
const BUDGET = 60_000;

const pageNow = (): PageId => PAGES.find(({ id }) => location.hash === `#${id}`)?.id ?? 'plan';

/** The page is in the address, so the back button of the browser works. */
function usePage(): PageId {
  const [page, setPage] = useState(pageNow);
  useEffect(() => {
    const follow = (): void => setPage(pageNow());
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);
  return page;
}

function Plan() {
  const t = useTexts(TRIP_TEXTS);
  const [day, setDay] = useState<DayId>('fri');
  return (
    <div>
      <Tabs
        id="days"
        label={t.days}
        items={DAYS.map((id) => ({ id, title: t.dayNames[id] }))}
        selected={day}
        onSelect={setDay}
      />
      <TabPanel tabs="days" selected={day}>
        <Timeline label={t.planOf(t.dayNames[day])}>
          {t.stops[day].map(({ time, title, text }, i) => (
            <TimelineItem
              key={time}
              title={title}
              time={time}
              tone={i === 0 ? 'accent' : 'neutral'}
            >
              {text}
            </TimelineItem>
          ))}
        </Timeline>
      </TabPanel>
    </div>
  );
}

function Budget() {
  const t = useTexts(TRIP_TEXTS);
  const lang = useLang();
  const spent = COSTS.reduce((sum, cost) => sum + cost, 0);
  return (
    <Stack>
      <Grid column="s">
        <Card>
          <Stat label={t.spent} value={yen(spent, lang)} hint={t.ofBudget(yen(BUDGET, lang))} />
        </Card>
        <Card>
          <Stat label={t.left} value={yen(BUDGET - spent, lang)} />
        </Card>
      </Grid>
      <Card title={t.shares} level={2}>
        <DonutChart
          label={t.shares}
          totalLabel={t.total}
          format={(value) => yen(value, lang)}
          items={t.costs.map((label, i) => ({ label, value: COSTS[i] ?? 0 }))}
        />
      </Card>
    </Stack>
  );
}

export function Trip() {
  const t = useTexts(TRIP_TEXTS);
  const page = usePage();
  const items = PAGES.map(({ id, icon }) => ({
    title: t.pages[id],
    href: `#${id}`,
    icon,
    current: id === page,
  }));
  return (
    <AppLayout
      title={t.title}
      width="m"
      nav={<NavList label={t.mainPages} items={items} />}
      tabs={<BottomNav label={t.mainPages} items={items} />}
    >
      <Stack gap="xl">
        <Stack gap="s">
          <Heading level={1}>{t.pages[page]}</Heading>
          <Muted>{t.dates}</Muted>
        </Stack>
        {/* Kept on the page, so that what was packed is still there after a look at the plan */}
        <div hidden={page !== 'packing'}>
          <Packing />
        </div>
        {page === 'plan' ? <Plan /> : null}
        {page === 'budget' ? <Budget /> : null}
        <Muted>{t.made}</Muted>
      </Stack>
    </AppLayout>
  );
}
