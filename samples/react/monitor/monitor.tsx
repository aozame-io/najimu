/** @jsxImportSource react */
/** Watching the machines of a plant: much on one screen, in a small and dense look. */
import { LineChart } from '@najimu/charts/react';
import {
  AppLayout,
  Button,
  Card,
  Heading,
  LogList,
  LogName,
  LogText,
  Meter,
  Muted,
  Notice,
  Stack,
  Stat,
  Switch,
} from '@najimu/ui/react';
import { useEffect, useState } from 'react';

import { localeOf } from '../../shared/language';
import { useLang, useTexts } from '../shown';
import { historyAt, machinesAt, timeAt, type Machine } from './machines';
import { MachineTable } from './machineTable';
import { MONITOR_TEXTS } from './texts';

import s from './monitor.module.css';

const POWER = { max: 900, perLoad: 2 };
const LOG = [
  { id: 'warm', time: '13:40' },
  { id: 'cleaned', time: '13:15' },
  { id: 'stopped', time: '12:50' },
  { id: 'shift', time: '12:00' },
] as const;

function Numbers({ machines }: { machines: readonly Machine[] }) {
  const t = useTexts(MONITOR_TEXTS);
  const locale = localeOf(useLang());
  const warm = machines.filter(({ state }) => state === 'warm').length;
  const running = machines.filter(({ state }) => state !== 'stopped').length;
  const output = machines.reduce((sum, machine) => sum + machine.output, 0);
  const power = machines.reduce((sum, { load }) => sum + load * POWER.perLoad, 0);
  return (
    <div className={s['numbers']}>
      <Card>
        <Stat label={t.running} value={running} hint={t.ofAll(machines.length)} />
      </Card>
      <Card>
        <Stat label={t.output} value={output.toLocaleString(locale)} hint={t.perHour} />
      </Card>
      <Card>
        <Stat label={t.alarms} value={warm} hint={t.alarmsHint} />
      </Card>
      <Card title={t.power}>
        <Meter
          label={t.power}
          value={power}
          max={POWER.max}
          text={t.powerText(power, POWER.max)}
          tone={power > POWER.max * 0.8 ? 'warning' : 'neutral'}
        />
      </Card>
    </div>
  );
}

function Alarm({ machines }: { machines: readonly Machine[] }) {
  const t = useTexts(MONITOR_TEXTS);
  const lang = useLang();
  const [seen, setSeen] = useState<readonly string[]>([]);
  const machine = machines.find(({ id, state }) => state === 'warm' && !seen.includes(id));
  if (machine === undefined) return null;
  const degrees = new Intl.NumberFormat(localeOf(lang), { style: 'unit', unit: 'celsius' });
  return (
    <Notice
      tone="danger"
      title={t.alarm}
      actions={
        <Button size="s" onClick={() => setSeen((all) => [...all, machine.id])}>
          {t.seen}
        </Button>
      }
    >
      {t.alarmText(t.machines[machine.id], degrees.format(machine.temperature))}
    </Notice>
  );
}

export function Monitor() {
  const t = useTexts(MONITOR_TEXTS);
  const [step, setStep] = useState(0);
  // Off at first: what moves by itself takes the eye from what is read
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!live) return undefined;
    const timer = setInterval(() => setStep((now) => now + 1), 2000);
    return () => clearInterval(timer);
  }, [live]);
  const machines = machinesAt(step);
  return (
    <AppLayout
      title={t.title}
      width="full"
      actions={
        <Switch checked={live} onChange={() => setLive((now) => !now)}>
          {t.live}
        </Switch>
      }
    >
      <Stack>
        <Stack row align="between">
          <Heading level={1}>{t.heading}</Heading>
          <Stack row>
            <Muted>{t.at(timeAt(step))}</Muted>
            <Button size="s" disabled={live} onClick={() => setStep((now) => now + 1)}>
              {t.step}
            </Button>
          </Stack>
        </Stack>
        <Alarm machines={machines} />
        <Numbers machines={machines} />
        <div className={s['two']}>
          <Card title={t.chart} level={2}>
            <LineChart
              label={t.chart}
              data={historyAt(step)}
              x="time"
              xLabel={t.time}
              min={40}
              max={100}
              format={{ style: 'unit', unit: 'celsius', maximumFractionDigits: 1 }}
              series={[
                { key: 'kiln', label: t.machines.kiln, color: 'var(--najimu-accent-mark)' },
                { key: 'press', label: t.machines.press },
              ]}
              marks={[{ value: 84, label: t.limit }]}
            />
          </Card>
          <Card title={t.log} level={2}>
            <LogList>
              {LOG.map(({ id, time }) => (
                <li key={id}>
                  <LogName>{time}</LogName>
                  <LogText>{t.logs[id]}</LogText>
                </li>
              ))}
            </LogList>
          </Card>
        </div>
        <MachineTable machines={machines} />
        <Muted>{t.made}</Muted>
      </Stack>
    </AppLayout>
  );
}
