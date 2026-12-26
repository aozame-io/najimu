/** @jsxImportSource react */
/** Single requests: choose one, and see what it waited for. */
import { FlameGraph } from '@najimu/charts/react';
import { TraceView } from '@najimu/dashboard/react';
import { Card, Empty, FormField, RichSelect, Stack } from '@najimu/ui/react';
import { useState } from 'react';

import { localeOf } from '../../shared/language';
import { useLang, useTexts } from '../shown';
import type { ViewProps } from './overview';
import { frameOf, requestsOf, spansOf } from './requests';
import { WATCH_TEXTS } from './texts';

const MS = { style: 'unit', unit: 'millisecond' } as const;

export function Requests({ span }: Pick<ViewProps, 'span'>) {
  const t = useTexts(WATCH_TEXTS);
  const locale = localeOf(useLang());
  const [chosen, setChosen] = useState('');
  const [part, setPart] = useState<string>();
  const requests = requestsOf(span);
  const request = requests.find(({ id }) => id === chosen) ?? requests[0];
  if (request === undefined) return <Empty>{t.noRequests}</Empty>;
  const write = new Intl.NumberFormat(locale, MS);
  const spans = spansOf(request, t.noAnswer);
  return (
    <Stack>
      <FormField label={t.request}>
        {(control) => (
          <RichSelect
            {...control}
            value={request.id}
            onChange={(id) => {
              setChosen(id);
              setPart(undefined);
            }}
            items={requests.map(({ id, name, at, duration, failed }) => ({
              id,
              title: `${name}, ${at.slice(11)}`,
              description: [write.format(duration), ...(failed ? [t.failed] : [])].join(' · '),
            }))}
          />
        )}
      </FormField>
      <Card title={request.name} level={2}>
        <TraceView label={request.name} spans={spans} selected={part} onSelect={setPart} />
      </Card>
      <Card title={t.whereTime} level={2}>
        <FlameGraph label={t.whereTime} root={frameOf(spans)} format={MS} />
      </Card>
    </Stack>
  );
}
