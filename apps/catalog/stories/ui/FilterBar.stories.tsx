/** @jsxImportSource #jsx */
import {
  Card,
  FilterBar,
  filterRows,
  Grid,
  SearchField,
  type FilterBarProps,
  type FilterField,
  type Filters,
} from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';

const FIELDS: FilterField[] = [
  {
    id: 'kind',
    title: 'Kind',
    filter: [
      { id: 'tea', title: 'Tea', count: 3 },
      { id: 'coffee', title: 'Coffee', count: 2 },
    ],
  },
  { id: 'price', title: 'Price', filter: 'number' },
  { id: 'since', title: 'New since', filter: 'date' },
];
type Drink = { name: string; kind: string; price: number; since: string };
const DRINKS: Drink[] = [
  { name: 'Sencha', kind: 'tea', price: 12, since: '2026-04-01' },
  { name: 'Hojicha', kind: 'tea', price: 9, since: '2026-10-12' },
  { name: 'Earl Grey', kind: 'tea', price: 8, since: '2025-11-03' },
  { name: 'Ethiopia', kind: 'coffee', price: 16, since: '2026-09-20' },
  { name: 'Colombia', kind: 'coffee', price: 14, since: '2025-06-15' },
];
const COLUMNS = [
  { id: 'name', value: (drink: Drink) => drink.name },
  { id: 'kind', value: (drink: Drink) => drink.kind },
  { id: 'price', value: (drink: Drink) => drink.price },
  { id: 'since', value: (drink: Drink) => drink.since },
];

/**
 * What narrows a list, a table or a page of cards.
 *
 * - Each of the `fields` gets a button that opens it. What is on stands below, each to be taken away
 * - `filters` are those of a `DataTable`, and `filterRows` narrows any list by them. A server can do it too
 * - In a narrow place the buttons become one, which opens a sheet with all of them
 * - A `SearchField` or a `SearchBox` goes in it as its content
 */
const meta: Meta<FilterBarProps> = {
  title: 'Data/FilterBar',
  id: 'components-filterbar',
  component: FilterBar,
  args: { fields: FIELDS },
  argTypes: { fields: { control: false }, children: { control: false } },
};
export default meta;

function Shop({ defaultFilters, ...props }: FilterBarProps) {
  const [filters, setFilters] = useState<Filters>(defaultFilters ?? {});
  const [text, setText] = useState('');
  const shown = filterRows(DRINKS, COLUMNS, { ...filters, name: { text } });
  return (
    <>
      <FilterBar {...props} filters={filters} onFilter={setFilters} count={shown.length}>
        <SearchField
          aria-label="Find a drink"
          placeholder="Find a drink"
          value={text}
          onInput={(e) => setText(e.currentTarget.value)}
        />
      </FilterBar>
      <br />
      <Grid column="s">
        {shown.map(({ name, price }) => (
          <Card key={name} title={name}>
            ${price}
          </Card>
        ))}
      </Grid>
    </>
  );
}

export const Default: StoryObj<FilterBarProps> = {
  args: { defaultFilters: { kind: { values: ['tea'] }, price: { max: 10 } } },
  render: (args) => <Shop {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('2 results');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Price: ≤ 10' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('3 results'));
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Find a drink' }), 'cha');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('2 results'));
  }),
};

/** In a narrow place all of them are under one button. */
export const Narrow: StoryObj<FilterBarProps> = {
  args: { defaultFilters: { kind: { values: ['tea'] } } },
  render: (args) => (
    <div style={{ width: '320px', maxWidth: '100%' }}>
      <Shop {...args} />
    </div>
  ),
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filters (1)' }));
    await waitFor(() => expect(canvas.getByRole('dialog', { name: 'Filters' })).toBeVisible());
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Coffee 2' }));
    await expect(await canvas.findByRole('button', { name: 'Show 5 results' })).toBeVisible();
  }),
};
