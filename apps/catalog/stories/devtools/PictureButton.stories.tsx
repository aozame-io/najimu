/** @jsxImportSource #jsx */
import { PictureButton, type PictureButtonProps } from '@najimu/devtools/preact';
import { Card, Meter, Stack } from '@najimu/ui/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect } from '@soroe/soroe/test';

import { inEnglish } from '../shared/language';

/**
 * Saves a part of the page as a picture, or copies it: a chart for a report, a card to share. The
 * picture is made in the browser, and nothing is sent.
 *
 * - PNG and WebP look like the page, SVG has shapes and text that a design tool can take apart
 * - The button itself is never in the picture. To leave out something else, put
 *   `data-najimu-no-picture` on it
 * - What an SVG cannot show is said once it is saved
 */
const meta: Meta<PictureButtonProps> = {
  title: 'Developer tools/PictureButton',
  id: 'components-picturebutton',
  component: PictureButton,
  args: { target: '#seats', name: 'seats', margin: 16 },
  render: (args) => (
    <Stack>
      <div id="seats">
        <Card>
          <Stack>
            <p>Seats sold this week</p>
            <Meter label="Monday" value={62} max={100} text="62 of 100" />
            <Meter label="Tuesday" value={48} max={100} text="48 of 100" />
            <Meter label="Wednesday" value={91} max={100} text="91 of 100" />
          </Stack>
        </Card>
      </div>
      <PictureButton {...args} />
    </Stack>
  ),
};
export default meta;

/** Open the menu and choose a format. */
export const Default: StoryObj<PictureButtonProps> = {
  play: inEnglish(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Save as a picture'));
    await expect(canvas.getByRole('menuitem', { name: 'Save as PNG' })).toBeVisible();
    await expect(canvas.getByRole('menuitem', { name: 'Copy the picture' })).toBeVisible();
  }),
};

/** With one action there is no menu: the button does it at once. */
export const OneFormat: StoryObj<PictureButtonProps> = {
  args: { actions: ['png'], label: 'Download the chart' },
};
