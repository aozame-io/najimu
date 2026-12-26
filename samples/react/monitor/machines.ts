/** The numbers of a plant that does not exist, worked out from a step so that they are the same each time. */
export type MachineId = 'press' | 'mixer' | 'kiln' | 'packer' | 'cooler' | 'belt';
export type State = 'running' | 'warm' | 'stopped';
export type Machine = {
  id: MachineId;
  state: State;
  temperature: number;
  load: number;
  output: number;
};

type Base = { id: MachineId; temperature: number; load: number; output: number; limit: number };
const BASES: readonly Base[] = [
  { id: 'press', temperature: 61, load: 72, output: 418, limit: 75 },
  { id: 'mixer', temperature: 38, load: 55, output: 512, limit: 60 },
  { id: 'kiln', temperature: 82, load: 88, output: 240, limit: 84 },
  { id: 'packer', temperature: 33, load: 47, output: 396, limit: 55 },
  { id: 'cooler', temperature: 12, load: 64, output: 305, limit: 20 },
  { id: 'belt', temperature: 29, load: 0, output: 0, limit: 50 },
];

/** Up and down around zero, differently for each machine. */
const swing = (step: number, seed: number): number =>
  Math.sin(step * 0.7 + seed * 1.9) * 0.7 + Math.sin(step * 0.23 + seed) * 0.3;

export function machinesAt(step: number): Machine[] {
  return BASES.map(({ id, temperature, load, output, limit }, seed) => {
    const isStopped = load === 0;
    const now = isStopped ? temperature : temperature + swing(step, seed) * 5;
    return {
      id,
      state: isStopped ? 'stopped' : now > limit ? 'warm' : 'running',
      temperature: Math.round(now * 10) / 10,
      load: isStopped ? 0 : Math.round(Math.min(100, load + swing(step + 3, seed) * 6)),
      output: isStopped ? 0 : Math.round(output + swing(step + 5, seed) * 20),
    };
  });
}

/** The last 24 steps of the kiln and the press, for the chart. A step is five minutes. */
export function historyAt(step: number): { time: string; kiln: number; press: number }[] {
  return Array.from({ length: 24 }, (_, i) => {
    const at = step - 23 + i;
    const machines = new Map(machinesAt(at).map(({ id, temperature }) => [id, temperature]));
    return {
      time: timeAt(at),
      kiln: machines.get('kiln') ?? 0,
      press: machines.get('press') ?? 0,
    };
  });
}

const two = (n: number): string => String(n).padStart(2, '0');

/** Step 0 is 14:00. */
export function timeAt(step: number): string {
  const minutes = (((14 * 60 + step * 5) % 1440) + 1440) % 1440;
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}
