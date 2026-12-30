/** The table of settings in the stories of the parts without a framework. */
import { button, colorField, fileField, h, setColor, table, tableSection } from '@najimu/ui/dom';

const HEAD = ['Name', 'Description', 'Value'];

const row = (name: string, about: string, field: HTMLElement): HTMLElement =>
  h(
    'tr',
    null,
    h('th', { scope: 'row' }, name),
    h('td', { 'data-label': 'Description' }, about),
    h('td', { 'data-label': 'Value' }, field),
  );

export const settings = (onChange: (value: unknown) => void): HTMLElement =>
  table(
    { label: 'Settings', narrow: 'stack', style: 'width: 100%' },
    h('thead', null, h('tr', null, ...HEAD.map((name) => h('th', { scope: 'col' }, name)))),
    h(
      'tbody',
      null,
      tableSection({ columns: HEAD.length }, 'Looks'),
      row(
        'color',
        'Of the label',
        colorField({
          label: 'color',
          pickerLabel: 'Pick the color',
          value: '#0f7b4d',
          swatches: [
            { value: '#0f7b4d', title: 'Green' },
            { value: '#991e3b', title: 'Red' },
          ],
          swatchesLabel: 'Colors of the shop',
          onChange,
        }),
      ),
    ),
    h(
      'tbody',
      null,
      tableSection({ columns: HEAD.length }, 'Content'),
      row('picture', 'Beside the label', fileField({ 'aria-label': 'picture', accept: 'image/*' })),
    ),
  );

/** A field that takes every color of CSS, and a button that sets it from outside. */
export function anyColor(onChange: (value: unknown) => void, width = 'auto'): HTMLElement {
  const field = colorField({
    label: 'Background',
    pickerLabel: 'Pick the background',
    format: 'css',
    value: 'tomato',
    swatches: [
      { value: '#f00', title: 'Red' },
      { value: 'navy', title: 'Navy' },
      { value: 'transparent', title: 'Transparent' },
    ],
    swatchesLabel: 'Backgrounds',
    onChange,
  });
  return h(
    'div',
    { style: `display: grid; gap: 8px; justify-items: start; width: ${width}` },
    field,
    button({ onClick: () => setColor(field, 'tomato') }, 'Reset'),
  );
}

/** Whether the parts of the color field in `box` are on one line, if it has the 300px that they need. */
export function isOnOneLine(box: HTMLElement): boolean {
  const field = box.querySelector('[role="group"]');
  const tops = [...(field?.children ?? [])].map((el) => Math.round(el.getBoundingClientRect().top));
  return field !== null && (field.clientWidth < 300 || new Set(tops).size === 1);
}
