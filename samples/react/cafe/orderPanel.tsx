/** @jsxImportSource react */
import { CartIcon, TrashIcon } from '@najimu/icons/react';
import {
  Button,
  Empty,
  FormField,
  Heading,
  IconButton,
  List,
  Muted,
  Notice,
  SegmentedControl,
  Stack,
  Steps,
  TextField,
} from '@najimu/ui/react';
import { useState } from 'react';

import { yen } from '../../shared/numbers';
import { useLang, useTexts } from '../shown';
import { CAFE_TEXTS } from './menu';
import { itemOf, priceOf, totalOf, type Line } from './order';

import s from './cafe.module.css';

const WAITS = ['10', '20', '30'] as const;
type Wait = (typeof WAITS)[number];
type Sent = { name: string; wait: Wait };

function Thanks({ sent, onAgain }: { sent: Sent; onAgain: () => void }) {
  const t = useTexts(CAFE_TEXTS);
  return (
    <Stack>
      <Notice tone="success" title={t.sentTitle}>
        {t.sent(sent.name, Number(sent.wait))}
      </Notice>
      <Steps
        label={t.progress}
        current="making"
        items={(['received', 'making', 'ready'] as const).map((id) => ({ id, title: t.steps[id] }))}
      />
      <Button onClick={onAgain}>{t.again}</Button>
    </Stack>
  );
}

function OrderForm({ onSend }: { onSend: (sent: Sent) => void }) {
  const t = useTexts(CAFE_TEXTS);
  const [wait, setWait] = useState<Wait>('10');
  const [error, setError] = useState('');
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const field = e.currentTarget.elements.namedItem('name');
        if (!(field instanceof HTMLInputElement)) return;
        const name = field.value.trim();
        if (name === '') {
          setError(t.nameMissing);
          field.focus();
        } else onSend({ name, wait });
      }}
    >
      <Stack>
        <SegmentedControl
          label={t.pickup}
          items={WAITS.map((id) => ({ id, title: t.minutes(Number(id)) }))}
          selected={wait}
          onSelect={setWait}
        />
        <FormField label={t.name} required={t.required} error={error}>
          {(control) => <TextField {...control} name="name" autoComplete="nickname" />}
        </FormField>
        <Button type="submit" tone="primary">
          {t.send}
        </Button>
      </Stack>
    </form>
  );
}

type OrderPanelProps = {
  lines: readonly Line[];
  onRemove: (id: string) => void;
  onClear: () => void;
};

export function OrderPanel({ lines, onRemove, onClear }: OrderPanelProps) {
  const t = useTexts(CAFE_TEXTS);
  const lang = useLang();
  const [sent, setSent] = useState<Sent>();
  if (sent !== undefined) {
    return (
      <Thanks
        sent={sent}
        onAgain={() => {
          setSent(undefined);
          onClear();
        }}
      />
    );
  }
  const detailsOf = ({ item, size, oat }: Line): string =>
    itemOf(item)?.kind === 'food' ? '' : [t.sizes[size], ...(oat ? [t.oat] : [])].join(' · ');
  return (
    <Stack>
      <Heading level={2}>{t.order}</Heading>
      <List
        label={t.order}
        items={lines}
        empty={
          <Empty icon={<CartIcon />} title={t.empty}>
            {t.emptyHint}
          </Empty>
        }
        // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
        actions={(line) => (
          <IconButton
            icon={<TrashIcon />}
            label={t.remove(t.items[line.item].name)}
            onClick={() => onRemove(line.id)}
          />
        )}
      >
        {(line) => (
          <div className={s['line']}>
            <span>
              {t.items[line.item].name} × {line.count}
              <br />
              <Muted>{detailsOf(line)}</Muted>
            </span>
            <span>{yen(priceOf(line), lang)}</span>
          </div>
        )}
      </List>
      {lines.length === 0 ? null : (
        <>
          <div className={s['total']}>
            <span>{t.total}</span>
            <span>{yen(totalOf(lines), lang)}</span>
          </div>
          <OrderForm onSend={setSent} />
        </>
      )}
    </Stack>
  );
}
