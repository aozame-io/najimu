/** @jsxImportSource #jsx */
import { EventTimeline, type EventTimelineProps } from '@najimu/dashboard/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import {
  busyDays,
  busyPeriods,
  events,
  kinds,
  outage,
  redHours,
  shortOutages,
} from '../shared/eventData';
import { inEnglish } from '../shared/language';

/**
 * Many events, one row for each hour, day or week.
 *
 * - The events of a row are dots side by side. A press on the row opens it and shows them in words
 * - Color, shape and size are for the eye. The names of the `kinds` and the `title` say the same in words
 * - What went on for a while, such as an outage, is a band beside the rows
 * - Hours, days or weeks in which nothing happened share one row
 * - For a few events with their texts always open, use `Timeline`
 */
const meta: Meta<EventTimelineProps> = {
  title: 'Data/EventTimeline',
  id: 'components-eventtimeline',
  component: EventTimeline,
  args: { label: 'Events of the shop', events, kinds, periods: [outage] },
  argTypes: { empty: { control: false } },
};
export default meta;

type Story = StoryObj<EventTimelineProps>;

export const Default: Story = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    const row = canvas.getByRole('button', { name: /9:00.*Outage from 9:40.*3 events/u });
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(row);
    await expect(canvas.getByText('The shop does not answer')).toBeVisible();
    await expect(canvas.getAllByText('Nothing happened')).toHaveLength(2);
  }),
};
/** A row for each day. A day with very many events draws 60 of them, the large ones first, and says how many are left. */
export const Days: Story = {
  args: { label: 'Jobs', unit: 'day', events: busyDays(30), periods: busyPeriods },
};
/** Half a year of days. Rows out of sight are not laid out until they are scrolled to. */
export const HalfAYear: Story = {
  args: { label: 'Jobs', unit: 'day', events: busyDays(180), periods: busyPeriods },
};
/** `newestFirst` puts the last row on top, for reading back from today, and `open` has it open at first. `note` writes a few words at the end of a row. */
export const NewestFirst: Story = {
  args: {
    label: 'Jobs',
    unit: 'day',
    newestFirst: true,
    open: 1,
    events: busyDays(30),
    periods: busyPeriods,
    note: redHours,
  },
};
/** A row for each week: for events over many months. */
export const Weeks: Story = {
  args: {
    label: 'Jobs',
    unit: 'week',
    newestFirst: true,
    events: busyDays(180),
    periods: busyPeriods,
    note: redHours,
  },
};
/** Periods one after the other share a lane, however many a day has. One at the same time stands beside them. */
export const ManyPeriods: Story = {
  args: {
    label: 'Jobs',
    unit: 'day',
    newestFirst: true,
    events: busyDays(3),
    periods: shortOutages,
  },
};
/** `from` and `to` show quiet hours at the ends too. A period without an end still goes on. */
export const StillGoingOn: Story = {
  args: {
    events: events.slice(0, 4),
    periods: [{ id: 'outage', label: 'Outage', start: '2026-12-22T09:40' }],
    from: '2026-12-22T00:00',
    to: '2026-12-22T13:30',
  },
};
export const Empty: Story = {
  args: { events: [], periods: [], empty: 'Nothing happened yet.' },
};
