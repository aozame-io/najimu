/** @jsxImportSource #jsx */
import { StateTimeline, type StateTimelineProps } from '@najimu/charts/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';
import { SERVICES, STATES } from '../shared/monitorData';

/**
 * Which state each of several things was in, and when: services that were up or down, a job that ran or
 * failed.
 *
 * - The name of the state is in its span where there is room, and always on hover and in the table
 * - A hatched part is a time of which nothing is known
 * - `share` says at the end of a row how much of the known time was in that state
 */
const meta: Meta<StateTimelineProps> = {
  title: 'Data/Charts/StateTimeline',
  id: 'charts-statetimeline',
  component: StateTimeline,
  args: {
    label: 'Services today',
    rows: SERVICES,
    states: STATES,
    from: '2026-12-22T00:00',
    to: '2026-12-23T00:00',
    share: 'up',
  },
};
export default meta;

export const Default: StoryObj<StateTimelineProps> = {
  play: inEnglish(async ({ canvas }) => {
    await expect(canvas.getByRole('table', { hidden: true })).toHaveTextContent('Down');
  }),
};

/** One check a minute for a day. Equal ones that follow each other are one span. */
export const Checks: StoryObj<StateTimelineProps> = {
  args: {
    label: 'Checks of the site',
    rows: ['Home', 'Search'].map((label, row) => ({
      label,
      spans: Array.from({ length: 1440 }, (_, minute) => ({
        from: `2026-12-22T${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`,
        state: (minute + row * 300) % 500 < 14 ? 'down' : 'up',
      })),
    })),
    states: STATES.filter(({ key }) => key !== 'slow'),
  },
};
