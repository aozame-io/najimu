/** @jsxImportSource react */
/** Watching the services of a web shop: how they do, what they write, and where a request spent its time. */
import {
  RefreshButton,
  TimeRangePicker,
  timeRangeOf,
  type TimeRange,
} from '@najimu/dashboard/react';
import { AppLayout, Heading, Muted, Stack, TabPanel, Tabs } from '@najimu/ui/react';
import { useState } from 'react';

import { useTexts } from '../shown';
import { Logs } from './logs';
import { Overview } from './overview';
import { Requests } from './requestsView';
import { Services } from './services';
import { WATCH_TEXTS } from './texts';

type View = 'overview' | 'services' | 'logs' | 'requests';

export function Watch() {
  const t = useTexts(WATCH_TEXTS);
  const [view, setView] = useState<View>('overview');
  const [range, setRange] = useState<TimeRange>({ last: 'PT1H' });
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState('');
  const choose = (next: TimeRange): void => {
    setRange(next);
    setNow(new Date());
  };
  const span = timeRangeOf(range, { now });
  const shown = { span, onZoom: choose };
  return (
    <AppLayout title="shop.example" width="full">
      <Stack>
        <Stack row align="between">
          <Heading level={1}>{t.heading}</Heading>
          <Stack row>
            <TimeRangePicker value={range} onChange={choose} />
            <RefreshButton onRefresh={() => setNow(new Date())} />
          </Stack>
        </Stack>
        <Tabs
          id="views"
          label={t.views}
          selected={view}
          onSelect={setView}
          items={(['overview', 'services', 'logs', 'requests'] as const).map((id) => ({
            id,
            title: t.view[id],
          }))}
        />
        <TabPanel tabs="views" selected={view}>
          {view === 'overview' ? <Overview {...shown} /> : null}
          {view === 'services' ? <Services {...shown} /> : null}
          {view === 'logs' ? <Logs {...shown} query={query} onQuery={setQuery} /> : null}
          {view === 'requests' ? <Requests {...shown} /> : null}
        </TabPanel>
        <Muted>{t.made}</Muted>
      </Stack>
    </AppLayout>
  );
}
