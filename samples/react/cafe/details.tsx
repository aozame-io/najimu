/** @jsxImportSource react */
import {
  Button,
  Choice,
  DialogActions,
  Drawer,
  FormField,
  NumberField,
  SegmentedControl,
  Stack,
} from '@najimu/ui/react';
import { useState } from 'react';

import { yen } from '../../shared/numbers';
import { useLang, useTexts } from '../shown';
import { CAFE_TEXTS, type ItemId } from './menu';
import { itemOf, priceOf, type Line, type Size } from './order';

import checkbox from '../../shared/checkbox.module.css';

/** The id that the buttons of the menu open. */
export const DETAILS = 'details';

type DetailsProps = { item: ItemId; onAdd: (line: Omit<Line, 'id'>) => void };

/** A sheet from the bottom, near the thumb: the size, the milk and how many. */
export function Details({ item, onAdd }: DetailsProps) {
  const t = useTexts(CAFE_TEXTS);
  const lang = useLang();
  const [size, setSize] = useState<Size>('m');
  const [oat, setOat] = useState(false);
  const [count, setCount] = useState(1);
  const line = { item, size, oat, count };
  const { name, about } = t.items[item];
  return (
    <Drawer id={DETAILS} side="bottom" title={name} description={about}>
      <Stack>
        {itemOf(item)?.kind === 'drinks' ? (
          <>
            <SegmentedControl
              label={t.size}
              items={(['s', 'm', 'l'] as const).map((id) => ({ id, title: t.sizes[id] }))}
              selected={size}
              onSelect={setSize}
            />
            <Choice type="checkbox" checked={oat} onChange={setOat} className={checkbox['box']}>
              {t.oat}
            </Choice>
          </>
        ) : null}
        <FormField label={t.count}>
          {(control) => (
            <NumberField
              {...control}
              min={1}
              max={9}
              value={count}
              onChange={({ currentTarget }) =>
                setCount(Math.min(9, Math.max(1, Math.round(currentTarget.valueAsNumber) || 1)))
              }
            />
          )}
        </FormField>
        <DialogActions>
          <Button tone="primary" closes={DETAILS} onClick={() => onAdd(line)}>
            {t.add} · {yen(priceOf(line), lang)}
          </Button>
        </DialogActions>
      </Stack>
    </Drawer>
  );
}
