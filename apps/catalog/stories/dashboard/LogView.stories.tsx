/** @jsxImportSource #jsx */
import { LogView, type LogViewProps } from '@najimu/dashboard/preact';
import { Button, Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, userEvent } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { linesOf } from '../shared/watchData';

const LINES = linesOf(60);

/**
 * The lines that a service writes, each with its time and its level.
 *
 * - A line with `fields` can be opened to read them, and to look for others with the same value
 * - The level is a word and a color
 * - Lines out of sight are on the page, so the search of the browser finds them. Show some thousand, and
 *   load older ones with `onLoadMore`
 */
const meta: Meta<LogViewProps> = {
  title: 'Data/Dashboards/LogView',
  id: 'components-logview',
  component: LogView,
  args: { label: 'Logs of the shop', lines: LINES, onFind: fn() },
};
export default meta;

export const Default: StoryObj<LogViewProps> = {
  play: inEnglish(async ({ args, canvas }) => {
    await userEvent.click(canvas.getByText(/^GET \/products/u, { selector: 'li:first-child *' }));
    await userEvent.click(canvas.getAllByRole('button', { name: 'tyo-01' })[0] ?? document.body);
    await expect(args.onFind).toHaveBeenCalledWith('host', 'tyo-01');
  }),
};

/** The words that were searched for are marked. Long lines go on below with `wrap`. */
export const Marked: StoryObj<LogViewProps> = { args: { highlight: 'the bank', wrap: true } };

/** With `follow`, it stays at the newest line until the reader scrolls away. */
export const Follow: StoryObj<LogViewProps> = {
  render: function Growing() {
    const [count, setCount] = useState(40);
    return (
      <Stack>
        <Button onClick={() => setCount(count + 5)}>5 new lines</Button>
        <LogView label="Logs of the shop" lines={linesOf(count)} follow height={260} />
      </Stack>
    );
  },
};

export const Empty: StoryObj<LogViewProps> = {
  args: { lines: [], empty: 'No line has this in it', height: 160 },
};
