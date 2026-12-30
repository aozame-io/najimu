/** What is used of the events of a DataGrid, which each framework types in its own way. */
import type { ListKeyEvent } from '#ui/internal';

export type KeyEvent = ListKeyEvent & {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
};
export type FieldEvent = { target: EventTarget | null };

export const textOf = ({ target }: FieldEvent): string =>
  target instanceof HTMLInputElement || target instanceof HTMLSelectElement ? target.value : '';
