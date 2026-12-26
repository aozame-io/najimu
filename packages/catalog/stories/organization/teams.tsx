/** @jsxImportSource #jsx */
import { OrgChart, type OrgUnit } from '@najimu/organization/preact';
import {
  Button,
  Card,
  Dialog,
  DialogActions,
  FormField,
  Muted,
  Stack,
  TreeSelect,
  useToast,
  type TreeItem,
} from '@najimu/ui/preact';

import { useState } from '#jsx';

import { UNITS } from './data';

const find = (units: readonly OrgUnit[], id: string | undefined): OrgUnit | undefined => {
  const all = units.flatMap((unit) => [unit, find(unit.children ?? [], id)]);
  return all.find((unit) => unit?.id === id);
};
const parentOf = (units: readonly OrgUnit[], id: string | undefined): string | undefined => {
  const all = units.flatMap(({ id: own, children = [] }) =>
    children.some((one) => one.id === id) ? [own] : [parentOf(children, id)],
  );
  return all.find((one) => one !== undefined);
};
const holding = (unit: OrgUnit, children: readonly OrgUnit[]): OrgUnit => ({ ...unit, children });
const without = (units: readonly OrgUnit[], id: string): OrgUnit[] =>
  units
    .filter((unit) => unit.id !== id)
    .map((unit) => holding(unit, without(unit.children ?? [], id)));
const withIn = (units: readonly OrgUnit[], to: string, added: OrgUnit): OrgUnit[] =>
  units.map((unit) => {
    const children = withIn(unit.children ?? [], to, added);
    return holding(unit, unit.id === to ? [...children, added] : children);
  });
/** A team goes into any other, but not into itself or into one of its own. */
const placesFor = (units: readonly OrgUnit[], id: string): TreeItem[] =>
  without(units, id).map(({ id: own, title, children = [] }) =>
    children.length === 0
      ? { id: own, title }
      : { id: own, title, children: placesFor(children, id) },
  );

/** Choose a team in the chart, then say where it goes. A dialog also works on a phone and without a mouse. */
export function Teams() {
  const toast = useToast();
  const [units, setUnits] = useState(UNITS);
  const [selected, setSelected] = useState<string>();
  const [to, setTo] = useState<string>();
  const [isMoving, setIsMoving] = useState(false);
  const team = find(units, selected);
  // None for the one at the top, which goes nowhere
  const parent = parentOf(units, selected);
  const move = (): void => {
    if (team === undefined || to === undefined) return;
    const before = units;
    setUnits(withIn(without(units, team.id), to, team));
    setIsMoving(false);
    toast('The team is moved.', {
      tone: 'success',
      action: { label: 'Undo', onPress: () => setUnits(before) },
    });
  };
  return (
    <Stack>
      <Card>
        <Stack row align="between">
          {team === undefined ? <Muted>Choose a team in the chart.</Muted> : team.title}
          <Button
            disabled={parent === undefined}
            onClick={() => {
              setTo(parent);
              setIsMoving(true);
            }}
          >
            Move to…
          </Button>
        </Stack>
      </Card>
      <OrgChart label="Teams" units={units} selected={selected} onSelect={setSelected} />
      <Dialog open={isMoving} title="Move the team" onClose={() => setIsMoving(false)}>
        <Stack>
          <FormField label="Into which team?">
            {(control) => (
              <TreeSelect
                {...control}
                items={placesFor(units, selected ?? '')}
                value={to}
                onChange={setTo}
              />
            )}
          </FormField>
          <DialogActions>
            <Button onClick={() => setIsMoving(false)}>Cancel</Button>
            <Button tone="primary" disabled={to === parent} onClick={move}>
              Move
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>
    </Stack>
  );
}
