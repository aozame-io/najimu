/** @jsxImportSource #jsx */
import { TraceView, type TraceViewProps } from '@najimu/dashboard/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, userEvent } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { SPANS } from '../shared/watchData';

/**
 * What a request was made of and how long each part took, below each other in time: to find the one that
 * the others waited for.
 *
 * - The spans can be in any order. `parent` says what one is a part of
 * - The triangle closes a span with parts. A press on a row selects it, for the app to show more of it
 * - With the keyboard, the arrows go through the tree, open and close, and Enter selects
 */
const meta: Meta<TraceViewProps> = {
  title: 'Data/Dashboards/TraceView',
  id: 'components-traceview',
  component: TraceView,
  args: { label: 'POST /checkout', spans: SPANS },
  render: function Selecting(args) {
    const [selected, setSelected] = useState<string>();
    return <TraceView {...args} selected={selected} onSelect={setSelected} />;
  },
};
export default meta;

export const Default: StoryObj<TraceViewProps> = {
  play: inEnglish(async ({ canvas }) => {
    const charge = canvas.getByRole('treeitem', { name: /^charge/u });
    await userEvent.click(charge);
    await expect(charge).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(charge).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(canvas.getByRole('treeitem', { name: /no answer in 500 ms$/u })).toHaveFocus();
  }),
};
