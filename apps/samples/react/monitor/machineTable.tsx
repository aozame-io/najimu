/** @jsxImportSource react */
import { Badge, Card, DataTable, type Column } from '@najimu/ui/react';

import { localeOf } from '../../shared/language';
import { useLang, useTexts } from '../shown';
import type { Machine, State } from './machines';
import { MONITOR_TEXTS } from './texts';

const TONES = { running: 'success', warm: 'danger', stopped: 'neutral' } as const satisfies Record<
  State,
  string
>;

/** Sorts and filters by itself. */
export function MachineTable({ machines }: { machines: readonly Machine[] }) {
  const t = useTexts(MONITOR_TEXTS);
  const locale = localeOf(useLang());
  const degrees = new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'celsius',
    minimumFractionDigits: 1,
  });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });
  const columns: Column<Machine>[] = [
    {
      id: 'machine',
      title: t.machine,
      cell: ({ id }) => t.machines[id],
      value: ({ id }) => t.machines[id],
      sortable: true,
    },
    {
      id: 'state',
      title: t.state,
      // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
      cell: ({ state }) => <Badge tone={TONES[state]}>{t.states[state]}</Badge>,
      value: ({ state }) => t.states[state],
      sortable: true,
      filter: 'select',
      nowrap: true,
    },
    {
      id: 'temperature',
      title: t.temperature,
      cell: ({ temperature }) => degrees.format(temperature),
      value: ({ temperature }) => temperature,
      sortable: true,
      end: true,
      nowrap: true,
    },
    {
      id: 'load',
      title: t.load,
      cell: ({ load }) => percent.format(load / 100),
      value: ({ load }) => load,
      sortable: true,
      end: true,
      nowrap: true,
    },
    {
      id: 'output',
      title: t.output,
      cell: ({ output }) => output.toLocaleString(locale),
      value: ({ output }) => output,
      sortable: true,
      end: true,
      nowrap: true,
    },
  ];
  return (
    <Card title={t.table} level={2}>
      <DataTable label={t.table} columns={columns} rows={machines} />
    </Card>
  );
}
