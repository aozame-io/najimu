/** The table of settings in the stories of the parts without a framework. */
import { colorField, fileField, h, table, tableSection } from '@najimu/ui/dom';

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
