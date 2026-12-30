/** A `WidgetDashboard` to try out, and what is seen of it (widgetDashboard.test.ts, widgetMoves.test.ts, widgetSettings.test.ts). */
import { mock } from 'bun:test';

import { flush } from '../../../tests/support/dom';
import { all, draw, one } from '../../../tests/support/stage';
import type { DashboardWidget, WidgetDashboardProps, WidgetPlace } from '../src/index';

const { jsx } = await import('../../../tests/support/preact');
const { useState } = await import('#jsx');
const { WidgetDashboard } = await import('../src/index');

export const WIDGETS: Readonly<Record<string, DashboardWidget>> = {
  orders: {
    title: 'Orders',
    description: 'How many there were',
    width: 3,
    height: 3,
    fields: [
      { type: 'text', key: 'note', label: 'Note', initial: 'none' },
      { type: 'number', key: 'days', label: 'Days', initial: 7, min: 1, max: 30 },
      { type: 'switch', key: 'change', label: 'With the change' },
      {
        type: 'select',
        key: 'shape',
        label: 'Shape',
        options: [
          { value: 'line', label: 'A line' },
          { value: 'bar', label: 'Bars' },
        ],
      },
    ],
    draw: ({ settings, title, place }) => `${place} ${title} ${JSON.stringify(settings)}`,
  },
  clock: {
    title: 'Clock',
    picture: 'a clock',
    minSize: { width: 3, height: 3 },
    maxSize: { width: 3, height: 3 },
    draw: () => 'tick',
  },
};
/** Large ones, to count them more easily: a widget is as wide as its cells without 16 px. */
export const CELLS = { width: 60, height: 40 };
export const FIRST: readonly WidgetPlace[] = [
  { id: 'a', widget: 'orders', column: 1, row: 1 },
  { id: 'c', widget: 'clock', column: 7, row: 1 },
];
export const edit = (first = FIRST, props: Partial<WidgetDashboardProps> = {}) => {
  const onChange = mock((_items: WidgetPlace[]): void => undefined);
  function Mine() {
    const [items, setItems] = useState(first);
    return jsx<WidgetDashboardProps>(WidgetDashboard, {
      label: 'Shop',
      widgets: WIDGETS,
      items,
      editing: true,
      cells: CELLS,
      onChange: (next: WidgetPlace[]) => {
        setItems(next);
        onChange(next);
      },
      ...props,
    });
  }
  draw(Mine, {});
  return { onChange, last: () => onChange.mock.lastCall?.[0] ?? [] };
};
export const widget = (id: string) => one(`[data-widget="${id}"]`);
export const contentOf = (id: string) => one(`[data-widget="${id}"] .najimu-content`).textContent;
/** Each widget and its cells: `a 1,1 3x3`. */
export const cells = (): string[] =>
  all('[data-widget]').map((el) => {
    const [column = '', width = ''] = el.style.gridColumn.split(' / span ');
    const [row = '', height = ''] = el.style.gridRow.split(' / span ');
    return `${el.dataset['widget'] ?? ''} ${column},${row} ${width}x${height}`;
  });
export const said = () => one('[role="status"]').textContent;
export const panel = () => all('[aria-label="Edit widget"]');
export const field = (label: string): HTMLInputElement | HTMLSelectElement => {
  const text = all('label').find((el) => el.textContent.startsWith(label));
  const input =
    text?.querySelector('input') ??
    document.querySelector<HTMLElement>(`#${CSS.escape(text?.getAttribute('for') ?? 'none')}`);
  if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement))
    throw new Error(`no field ${label}`);
  return input;
};
export const type = async (label: string, value: string): Promise<void> => {
  const input = field(label);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
};
