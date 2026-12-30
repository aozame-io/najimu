/** @jsxImportSource react */
/** The first view: what people look at every morning, side by side as they like it. */
import {
  BarChart,
  DonutChart,
  Funnel,
  Gauge,
  Histogram,
  TimeSeriesChart,
} from '@najimu/charts/react';
import {
  AlertList,
  Dashboard,
  ServiceGoal,
  type FixedRange,
  type TimeRange,
} from '@najimu/dashboard/react';
import { Button, Card, Empty, Stack, Stat, Switch, useToast } from '@najimu/ui/react';
import { useState, type ReactNode } from 'react';

import { localeOf } from '../../shared/language';
import { useLang, useTexts } from '../shown';
import {
  eventsOf,
  isTrouble,
  loadAt,
  msOf,
  responsesOf,
  rowsOf,
  SERVICES,
  slicesOf,
} from './numbers';
import { WATCH_TEXTS, type WidgetId } from './texts';

export type ViewProps = { span: FixedRange; onZoom: (range: TimeRange) => void };

type Place = { id: WidgetId; width: number; height: number };
const PLACES: readonly Place[] = [
  { id: 'traffic', width: 2, height: 2 },
  { id: 'speed', width: 2, height: 2 },
  { id: 'goal', width: 1, height: 2 },
  { id: 'load', width: 1, height: 2 },
  { id: 'alerts', width: 2, height: 2 },
  { id: 'failed', width: 2, height: 2 },
  { id: 'responses', width: 2, height: 2 },
  { id: 'checkout', width: 2, height: 1 },
  { id: 'share', width: 2, height: 1 },
];
const MS = { style: 'unit', unit: 'millisecond' } as const;
const SHARE = { style: 'percent', maximumFractionDigits: 1 } as const;
const BAD = 'var(--najimu-danger)';

function Traffic({ span, onZoom, height }: ViewProps & { height: number }) {
  const t = useTexts(WATCH_TEXTS);
  return (
    <TimeSeriesChart
      label={t.widgets.traffic}
      data={rowsOf(span)}
      x="at"
      {...span}
      shape="area"
      stacked
      group="watch"
      series={SERVICES.map((key) => ({ key, label: key }))}
      events={eventsOf(span, t)}
      onZoom={onZoom}
      height={height}
    />
  );
}

function Speed({ span, onZoom, height }: ViewProps & { height: number }) {
  const t = useTexts(WATCH_TEXTS);
  return (
    <TimeSeriesChart
      label={t.widgets.speed}
      data={rowsOf(span)}
      x="at"
      {...span}
      group="watch"
      series={[
        { key: 'slowest', label: 'p95', color: 2 },
        { key: 'median', label: 'p50', color: 1 },
      ]}
      marks={[{ value: 800, label: t.limit }]}
      stats={['mean', 'max']}
      format={MS}
      onZoom={onZoom}
      height={height}
    />
  );
}

function Failed({ span, onZoom }: ViewProps) {
  const t = useTexts(WATCH_TEXTS);
  const time = new Intl.DateTimeFormat(localeOf(useLang()), {
    timeZone: 'UTC',
    ...(msOf(span.to) - msOf(span.from) > 86_400_000
      ? { month: 'numeric', day: 'numeric', hour: 'numeric' }
      : { hour: 'numeric', minute: '2-digit' }),
  });
  const slices = slicesOf(span);
  return (
    <BarChart
      label={t.widgets.failed}
      data={slices.map(({ from, to, failed, hasTrouble }) => ({
        from,
        to,
        failed,
        name: time.format(msOf(from)),
        color: hasTrouble ? BAD : undefined,
      }))}
      x="name"
      xLabel={t.from}
      height={150}
      series={[
        {
          key: 'failed',
          label: t.failedPayments,
          color: 7,
          rowColor: 'color',
          rowColors: [{ color: BAD, label: t.trouble }],
        },
      ]}
      onOpen={({ from, to }) => onZoom({ from: String(from), to: String(to) })}
    />
  );
}

function Alerts({ span }: Pick<ViewProps, 'span'>) {
  const t = useTexts(WATCH_TEXTS);
  const toast = useToast();
  const [silenced, setSilenced] = useState(false);
  const isBad = isTrouble(msOf(span.to));
  return (
    <AlertList
      label={t.widgets.alerts}
      empty={<Empty>{t.noAlerts}</Empty>}
      items={[
        {
          id: 'bank',
          title: t.alerts.bank,
          state: isBad ? (silenced ? 'silenced' : 'firing') : 'resolved',
          detail: isBad ? t.bankNow : t.bankAgain,
          actions:
            isBad && !silenced ? (
              <Button
                size="s"
                onClick={() => {
                  setSilenced(true);
                  toast(t.silenced);
                }}
              >
                {t.silence}
              </Button>
            ) : undefined,
        },
        { id: 'disk', title: t.alerts.disk, state: 'pending', detail: '78% / 80%' },
        { id: 'backup', title: t.alerts.backup, state: 'resolved' },
      ]}
    />
  );
}

function Content({ id, isLarge, ...view }: ViewProps & { id: WidgetId; isLarge: boolean }) {
  const t = useTexts(WATCH_TEXTS);
  const { span } = view;
  const last = rowsOf(span).at(-1);
  const orders = Math.round(((msOf(span.to) - msOf(span.from)) / 60_000) * 38);
  const height = isLarge ? 420 : 190;
  const drawn: Record<WidgetId, () => ReactNode> = {
    traffic: () => <Traffic {...view} height={height} />,
    speed: () => <Speed {...view} height={height} />,
    goal: () => <ServiceGoal label={t.goal} target={0.99} actual={0.9936} period={t.days(30)} />,
    load: () => (
      <Gauge
        label={t.processors}
        value={loadAt(msOf(span.to))}
        max={1}
        format={{ style: 'percent', maximumFractionDigits: 0 }}
        levels={[
          { from: 0, label: t.levels.fine, tone: 'success' },
          { from: 0.7, label: t.levels.high, tone: 'warning' },
          { from: 0.9, label: t.levels.full, tone: 'danger' },
        ]}
      />
    ),
    alerts: () => <Alerts span={span} />,
    failed: () => <Failed {...view} />,
    responses: () => (
      <Histogram
        label={t.widgets.responses}
        values={responsesOf(span)}
        percentiles={[0.5, 0.95]}
        format={MS}
        height={isLarge ? 420 : 150}
      />
    ),
    checkout: () => (
      <Funnel
        label={t.widgets.checkout}
        items={[
          { label: t.steps.cart, value: Math.round(orders * 3.1) },
          { label: t.steps.address, value: Math.round(orders * 1.6) },
          { label: t.steps.paid, value: orders },
        ]}
      />
    ),
    share: () => (
      <DonutChart
        label={t.widgets.share}
        totalLabel={t.perMinute}
        items={SERVICES.map((label) => ({ label, value: last?.[label] ?? 0 }))}
      />
    ),
  };
  return drawn[id]();
}

function Numbers({ span }: Pick<ViewProps, 'span'>) {
  const t = useTexts(WATCH_TEXTS);
  const locale = localeOf(useLang());
  const rows = rowsOf(span);
  const [first, last] = [rows[0], rows.at(-1)];
  if (first === undefined || last === undefined) return null;
  const change = last.web / first.web - 1;
  const share = new Intl.NumberFormat(locale, SHARE);
  return (
    <Stack row>
      <Card>
        <Stat
          label={t.requests}
          value={SERVICES.reduce((sum, key) => sum + last[key], 0).toLocaleString(locale)}
          trend={change < 0 ? 'down' : 'up'}
          change={t.since(share.format(Math.abs(change)), change < 0)}
          hint={t.perMinute}
        />
      </Card>
      <Card>
        <Stat
          label={t.failedPayments}
          value={share.format(last.failed)}
          hint={last.failed > 0.05 ? t.trouble : t.usual}
          tone={last.failed > 0.05 ? 'danger' : 'neutral'}
        />
      </Card>
    </Stack>
  );
}

export function Overview({ span, onZoom }: ViewProps) {
  const t = useTexts(WATCH_TEXTS);
  const [places, setPlaces] = useState(PLACES);
  const [editing, setEditing] = useState(false);
  return (
    <Stack>
      <Stack row align="between">
        <Numbers span={span} />
        <Switch checked={editing} onChange={setEditing}>
          {t.arrange}
        </Switch>
      </Stack>
      <Dashboard
        label={t.view.overview}
        items={places.map((place) => ({
          id: place.id,
          width: place.width,
          height: place.height,
          title: t.widgets[place.id],
        }))}
        editing={editing}
        onChange={(next) => setPlaces(next.map(({ id, width, height }) => ({ id, width, height })))}
        enlargeable
        empty={
          <Empty>
            <Button onClick={() => setPlaces(PLACES)}>{t.startOver}</Button>
          </Empty>
        }
      >
        {({ id }, { isLarge }) => <Content id={id} isLarge={isLarge} {...{ span, onZoom }} />}
      </Dashboard>
    </Stack>
  );
}
