/** @jsxImportSource preact */
import { TrashIcon } from '@najimu/icons/preact';
import {
  Button,
  Choice,
  FormField,
  IconButton,
  Muted,
  Progress,
  SortableList,
  Stack,
  TextField,
  useToast,
} from '@najimu/ui/preact';
import { useState } from 'preact/hooks';

import { useTexts } from '../shown';
import { TRIP_TEXTS } from './texts';

import checkbox from '../../shared/checkbox.module.css';
import s from './trip.module.css';

/** One of ours has its title in the texts, so that it follows the language. */
type Thing = { id: string; own?: string };

export function Packing() {
  const t = useTexts(TRIP_TEXTS);
  const toast = useToast();
  const [things, setThings] = useState<readonly Thing[]>(() => t.packing.map(({ id }) => ({ id })));
  const [packed, setPacked] = useState<readonly string[]>(['tickets']);
  const [text, setText] = useState('');
  const titleOf = ({ id, own }: Thing): string =>
    own ?? t.packing.find((item) => item.id === id)?.title ?? id;
  const items = things.map((thing) => ({ ...thing, title: titleOf(thing) }));
  const done = things.filter(({ id }) => packed.includes(id)).length;

  const add = (): void => {
    const own = text.trim();
    if (own === '') return;
    setThings((all) => [...all, { id: crypto.randomUUID(), own }]);
    setText('');
    toast(t.added(own), { tone: 'success' });
  };
  const remove = (id: string, title: string): void => {
    const before = things;
    setThings((all) => all.filter((thing) => thing.id !== id));
    toast(t.removed(title), { action: { label: t.undo, onPress: () => setThings(before) } });
  };
  return (
    <Stack>
      <Progress
        label={t.packed}
        value={done}
        max={Math.max(things.length, 1)}
        text={t.packedText(done, things.length)}
      />
      <SortableList
        label={t.pages.packing}
        items={items}
        onOrder={(next) =>
          setThings(next.map(({ id, own }) => (own === undefined ? { id } : { id, own })))
        }
        // oxlint-disable-next-line react/no-unstable-nested-components -- called as a function, not drawn as a component
        actions={({ id, title }) => (
          <IconButton
            icon={<TrashIcon />}
            label={t.remove(title)}
            onClick={() => remove(id, title)}
          />
        )}
      >
        {({ id, title }) => (
          <Choice
            type="checkbox"
            className={checkbox['box']}
            checked={packed.includes(id)}
            onChange={(on) =>
              setPacked((all) => (on ? [...all, id] : all.filter((other) => other !== id)))
            }
          >
            {title}
          </Choice>
        )}
      </SortableList>
      <Muted>{t.orderHint}</Muted>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className={s['add']}>
          <FormField label={t.newItem}>
            {(control) => (
              <TextField
                {...control}
                value={text}
                onInput={({ currentTarget }) => setText(currentTarget.value)}
              />
            )}
          </FormField>
          <Button type="submit">{t.add}</Button>
        </div>
      </form>
    </Stack>
  );
}
