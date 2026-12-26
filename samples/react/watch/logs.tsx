/** @jsxImportSource react */
import { LogView, QueryField } from '@najimu/dashboard/react';
import { Button, Muted, Stack } from '@najimu/ui/react';
import { useState } from 'react';

import { localeOf } from '../../shared/language';
import { useLang, useTexts } from '../shown';
import { findLines, wordsOf } from './find';
import { linesOf, SERVICES } from './numbers';
import type { ViewProps } from './overview';
import { WATCH_TEXTS } from './texts';

type LogsProps = Pick<ViewProps, 'span'> & { query: string; onQuery: (query: string) => void };

/** `query` is what was asked for, and is kept by the page. What is typed is only here. */
export function Logs({ span, query, onQuery }: LogsProps) {
  const t = useTexts(WATCH_TEXTS);
  const locale = localeOf(useLang());
  const [typed, setTyped] = useState(query);
  const ask = (next: string): void => {
    setTyped(next);
    onQuery(next);
  };
  const lines = findLines(linesOf(span), query);
  return (
    <Stack>
      <QueryField
        aria-label={t.search}
        placeholder="service:payments -level:info"
        value={typed}
        onChange={setTyped}
        onSubmit={ask}
        keys={[
          { key: 'service', label: t.keys.service, values: SERVICES },
          { key: 'level', label: t.keys.level, values: ['debug', 'info', 'warn', 'error'] },
          { key: 'host', label: t.keys.host, values: ['tyo-01', 'tyo-02', 'tyo-03'] },
        ]}
      />
      <Stack row align="between">
        <Muted>{t.lines(lines.length.toLocaleString(locale))}</Muted>
        <Stack row>
          <Button size="s" onClick={() => ask('level:error')}>
            {t.onlyErrors}
          </Button>
          <Button size="s" disabled={query === '' && typed === ''} onClick={() => ask('')}>
            {t.all}
          </Button>
        </Stack>
      </Stack>
      <LogView
        label={t.view.logs}
        lines={lines}
        highlight={wordsOf(query)}
        height={520}
        empty={t.noLines}
        onFind={(key, value) => ask(`${key}:${value}`)}
      />
    </Stack>
  );
}
