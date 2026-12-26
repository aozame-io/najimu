/** @jsxImportSource react */
/** Ordering at a café: a menu, a sheet for the details, and the order at the side. */
import { PlusIcon } from '@najimu/icons/react';
import {
  AppLayout,
  Button,
  Card,
  Grid,
  Heading,
  Muted,
  SegmentedControl,
  Stack,
  useToast,
} from '@najimu/ui/react';
import { useState } from 'react';

import { yen } from '../../shared/numbers';
import { useLang, useTexts } from '../shown';
import { Details, DETAILS } from './details';
import { CAFE_TEXTS, MENU, type ItemId, type Kind } from './menu';
import { countOf, withLine, type Line } from './order';
import { OrderPanel } from './orderPanel';
import { Picture } from './picture';

export function Cafe() {
  const t = useTexts(CAFE_TEXTS);
  const lang = useLang();
  const toast = useToast();
  const [kind, setKind] = useState<Kind>('drinks');
  const [chosen, setChosen] = useState<ItemId>('house');
  const [lines, setLines] = useState<Line[]>([]);
  return (
    <AppLayout
      title={t.title}
      asideLabel={t.orderOf(countOf(lines))}
      aside={
        <OrderPanel
          lines={lines}
          onRemove={(id) => setLines((all) => all.filter((line) => line.id !== id))}
          onClear={() => setLines([])}
        />
      }
    >
      <Stack gap="xl">
        <Stack gap="s">
          <Heading level={1}>{t.heading}</Heading>
          <Muted>{t.intro}</Muted>
        </Stack>
        <SegmentedControl
          label={t.kind}
          items={[
            { id: 'drinks', title: t.kinds.drinks },
            { id: 'food', title: t.kinds.food },
          ]}
          selected={kind}
          onSelect={setKind}
        />
        <Grid>
          {MENU.filter((item) => item.kind === kind).map(({ id, price, art }) => (
            <Card key={id}>
              <Picture art={art} />
              <Stack gap="s">
                <Heading level={2}>{t.items[id].name}</Heading>
                <Muted>{t.items[id].about}</Muted>
                <Button
                  tone="primary"
                  opens={DETAILS}
                  aria-label={`${t.choose(t.items[id].name)}, ${yen(price, lang)}`}
                  onClick={() => setChosen(id)}
                >
                  <PlusIcon />
                  {yen(price, lang)}
                </Button>
              </Stack>
            </Card>
          ))}
        </Grid>
        <Muted>{t.made}</Muted>
      </Stack>
      <Details
        key={chosen}
        item={chosen}
        onAdd={(line) => {
          setLines((all) => withLine(all, line));
          toast(t.added(t.items[line.item].name), { tone: 'success' });
        }}
      />
    </AppLayout>
  );
}
