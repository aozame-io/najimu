import type { FieldEvent } from './input';
import { partNamed, type PartName } from './typing';

/** The field of one part of a date or a time. */
export type Control = HTMLInputElement | HTMLSelectElement;
export const controlsIn = (group: Element | null): Control[] =>
  group === null ? [] : [...group.querySelectorAll<Control>('[data-part]')];
export const partOf = (control: Control): PartName => partNamed(control.dataset['part']) ?? 'day';
export const controlOf = (e: FieldEvent): Control | undefined =>
  e.currentTarget instanceof HTMLInputElement || e.currentTarget instanceof HTMLSelectElement
    ? e.currentTarget
    : undefined;
