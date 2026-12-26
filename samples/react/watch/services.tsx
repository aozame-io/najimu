/** @jsxImportSource react */
/** The parts of the shop: which calls which, when each was well, and the machines below them. */
import { HostMap, Sankey, ServiceMap, StateTimeline, Treemap } from '@najimu/charts/react';
import { Card, Stack } from '@najimu/ui/react';

import { useTexts } from '../shown';
import { hostsAt, isTrouble, msOf, statesOf } from './numbers';
import type { ViewProps } from './overview';
import { WATCH_TEXTS } from './texts';

import s from './watch.module.css';

export function Services({ span }: ViewProps) {
  const t = useTexts(WATCH_TEXTS);
  const now = msOf(span.to);
  const bad = isTrouble(now);
  const bank = bad ? 'danger' : 'success';
  return (
    <Stack>
      <Card title={t.calls} level={2}>
        <ServiceMap
          label={t.calls}
          nodes={[
            { key: 'web', label: 'web', tone: 'success', note: t.levels.fine },
            { key: 'search', label: 'search', tone: 'success', note: t.levels.fine },
            { key: 'orders', label: 'orders', tone: 'success', note: t.levels.fine },
            {
              key: 'payments',
              label: 'payments',
              tone: bank,
              note: bad ? t.trouble : t.levels.fine,
            },
            { key: 'database', label: 'database', tone: 'success', note: t.levels.fine },
            { key: 'bank', label: t.bank, tone: bank, note: bad ? t.noAnswer : t.levels.fine },
          ]}
          links={[
            { from: 'web', to: 'search' },
            { from: 'web', to: 'orders' },
            { from: 'orders', to: 'payments', ...(bad ? { tone: 'danger', note: '11%' } : {}) },
            { from: 'search', to: 'database' },
            { from: 'orders', to: 'database' },
            { from: 'payments', to: 'bank', ...(bad ? { tone: 'danger', note: '3 s' } : {}) },
          ]}
        />
      </Card>
      <Card title={t.wellWhen} level={2}>
        <StateTimeline
          label={t.wellWhen}
          rows={statesOf(span)}
          states={[
            { key: 'well', label: t.levels.fine, tone: 'success' },
            { key: 'trouble', label: t.trouble, tone: 'danger' },
          ]}
          share="well"
          {...span}
        />
      </Card>
      <Card title={t.machines} level={2}>
        <HostMap
          label={t.machines}
          groups={hostsAt(now, t.places)}
          format={{ style: 'percent', maximumFractionDigits: 0 }}
          levels={[
            { from: 0, label: t.levels.fine, tone: 'success' },
            { from: 0.7, label: t.levels.high, tone: 'warning' },
            { from: 0.9, label: t.levels.full, tone: 'danger' },
          ]}
        />
      </Card>
      <div className={s['two']}>
        <Card title={t.memory} level={2}>
          <Treemap
            label={t.memory}
            format={{ style: 'unit', unit: 'gigabyte' }}
            items={[
              { label: 'orders-db', group: 'database', value: 48 },
              { label: 'products-db', group: 'database', value: 26 },
              { label: 'search-index', group: 'search', value: 38 },
              { label: 'search-api', group: 'search', value: 9 },
              { label: 'web-server', group: 'web', value: 16 },
              { label: 'web-images', group: 'web', value: 12 },
              { label: 'payments-api', group: 'payments', value: 7 },
            ]}
          />
        </Card>
        <Card title={t.ways} level={2}>
          <Sankey
            label={t.ways}
            height={260}
            flows={[
              { from: t.pages.found, to: t.pages.product, value: 4100 },
              { from: t.pages.found, to: t.pages.home, value: 3200 },
              { from: t.pages.home, to: t.pages.product, value: 2100 },
              { from: t.pages.home, to: t.pages.left, value: 1100 },
              { from: t.pages.product, to: t.pages.cart, value: 2700 },
              { from: t.pages.product, to: t.pages.left, value: 3500 },
            ]}
          />
        </Card>
      </div>
    </Stack>
  );
}
