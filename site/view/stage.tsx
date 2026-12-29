/** @jsxImportSource preact */
/** トップページの、見た目を選べる部品の並び。変わるのは UiProvider のトークンだけ。 */
import { chartsJa, chartsZhHans, LineChart } from '@najimu/charts/preact';
import type { BlockProps } from '@najimu/docs';
import {
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  FormField,
  NumberField,
  Progress,
  Rating,
  SegmentedControl,
  Slider,
  Stack,
  Stat,
  Switch,
  TextField,
  UiProvider,
} from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

import { LOOKS } from '../../samples/shared/looks';
import { homeTexts, LOOK_NAMES, type LookName } from '../homeTexts';

const ORDERS = [38, 41, 36, 52, 67, 84, 73];
/** 月と日が変わっても見た目が同じように、決まった日にする */
const DAY = '2026-12-24';

function Team({ code }: { code: string | undefined }) {
  const { team, owner, invited } = homeTexts(code).stage;
  return (
    <Card title={team}>
      <Stack>
        {[
          { name: 'Ada Lovelace', mark: <Badge>{owner}</Badge> },
          { name: 'Ben Okafor', mark: null },
          { name: 'Chloé Martin', mark: <Badge tone="warning">{invited}</Badge> },
        ].map(({ name, mark }) => (
          <Stack key={name} row>
            <Avatar name={name} isNamed />
            <span>{name}</span>
            {mark}
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}

function Visit({ code }: { code: string | undefined }) {
  const text = homeTexts(code).stage;
  const [mails, setMails] = useState(true);
  const [reminds, setReminds] = useState(false);
  return (
    <Card>
      <Stack>
        <FormField label={text.guest}>
          {(control) => <TextField {...control} defaultValue={text.guestName} />}
        </FormField>
        <FormField label={text.seats}>
          {(control) => <NumberField {...control} defaultValue={2} min={1} max={8} />}
        </FormField>
        <Switch checked={mails} onChange={setMails}>
          {text.notes}
        </Switch>
        <Switch checked={reminds} onChange={setReminds}>
          {text.reminder}
        </Switch>
        <Stack row>
          <Button emphasis="strong">{text.save}</Button>
          <Button>{text.cancel}</Button>
        </Stack>
      </Stack>
    </Card>
  );
}

function Shop({ code }: { code: string | undefined }) {
  const text = homeTexts(code).stage;
  const [stars, setStars] = useState(4);
  const [volume, setVolume] = useState(40);
  return (
    <Card>
      <Stack>
        <Progress label={text.stock} value={64} max={100} text={text.beans} />
        <Rating label={text.rating} value={stars} onChange={setStars} />
        <FormField label={text.sound}>
          {(control) => <Slider {...control} value={volume} onChange={setVolume} />}
        </FormField>
      </Stack>
    </Card>
  );
}

export default function Stage({ language: code }: BlockProps) {
  const text = homeTexts(code).stage;
  const [name, setName] = useState<LookName>('najimu');
  const [day, setDay] = useState<string | undefined>(DAY);
  const look = name === 'najimu' ? undefined : LOOKS[name];
  return (
    <>
      <div class="g-looks g-script">
        <SegmentedControl
          label={text.label}
          items={LOOK_NAMES.map((id) => ({ id, title: text.looks[id] }))}
          value={name}
          onChange={setName}
        />
      </div>
      <UiProvider page={false} words={{ ja: chartsJa, zh: chartsZhHans }} {...look}>
        <div class="g-stage">
          <Card>
            <Stat label={text.today} value="84" change={text.change} trend="up" tone="success" />
            <LineChart
              label={text.orders}
              data={ORDERS.map((orders, i) => ({ day: text.days[i] ?? '', orders }))}
              x="day"
              series={[{ key: 'orders', label: text.orders }]}
              height={150}
            />
          </Card>
          <Shop code={code} />
          <Visit code={code} />
          <Team code={code} />
          <Card>
            <Calendar aria-label={text.date} value={day} onChange={setDay} />
          </Card>
        </div>
      </UiProvider>
    </>
  );
}
