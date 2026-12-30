/** @jsxImportSource #jsx */
import {
  DeviceArt,
  deviceAngles,
  deviceShape,
  deviceTilt,
  TurnPad,
  type DeviceAngle,
  type DeviceArtProps,
} from '@najimu/devtools/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { ShopScreen } from '../shared/deviceScreen';
import { inEnglish } from '../shared/language';

import s from '../shared/deviceArt.module.css';

const PHONE = deviceShape('punch', { width: 412, height: 924 });

/**
 * Only the drawing of a device, for a screen that your app places itself: a page in a frame that has to
 * stay loaded, or a canvas with a zoom of its own. For anything else there is `DeviceFrame`.
 *
 * - `deviceShape` tells how much room the device takes on each side of the screen
 * - `deviceTilt` is the CSS that shows it from another side, and `TurnPad` lets the user turn it
 */
const meta: Meta<DeviceArtProps> = {
  title: 'Developer tools/DeviceArt',
  id: 'components-deviceart',
  parameters: { place: 'center' },
  component: DeviceArt,
  subcomponents: { TurnPad },
  args: { shape: PHONE, scale: 0.5 },
  argTypes: { shape: { control: false } },
};
export default meta;

/** The drawing alone, with nothing on its screen. */
export const Default: StoryObj<DeviceArtProps> = {
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-device]')?.getBoundingClientRect();
    await expect(box?.width).toBeCloseTo(PHONE.width / 2, 0);
    await expect(box?.height).toBeCloseTo(PHONE.height / 2, 0);
  },
};

function OwnScreen({ shape, scale = 1 }: DeviceArtProps) {
  const [angle, setAngle] = useState<DeviceAngle>(deviceAngles.left);
  const { width, height, screen, insets, corners } = shape;
  const px = (n: number): string => `${String(n * scale)}px`;
  return (
    <div className={s['place']} style={{ width: px(width), height: px(height) }}>
      <div className={s['turn']} style={{ transform: deviceTilt(shape, angle, scale) }}>
        <DeviceArt shape={shape} scale={scale} tilted={angle.x !== 0 || angle.y !== 0} />
        <div
          className={s['screen']}
          style={{
            top: px(insets.top),
            left: px(insets.left),
            width: px(screen.width),
            height: px(screen.height),
            borderRadius: corners.map(px).join(' '),
          }}
        >
          <ShopScreen />
        </div>
      </div>
      <TurnPad angle={angle} onAngle={setAngle} name="Pixel 11" />
    </div>
  );
}

/** With a screen that the app places over it, and turned by the user. */
export const WithScreen: StoryObj<DeviceArtProps> = {
  render: (args) => <OwnScreen {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const pad = canvas.getByRole('slider', { name: 'Turn Pixel 11' });
    pad.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(pad).toHaveAttribute('aria-valuetext', 'Turned 45°, tipped 0°'));
  }),
};
