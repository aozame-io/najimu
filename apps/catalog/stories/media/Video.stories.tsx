/** @jsxImportSource #jsx */
import { Video, type VideoProps } from '@najimu/media/preact';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, waitFor } from '@soroe/soroe/test';

import { useState } from '#jsx';

import { inEnglish } from '../shared/language';
import { SAMPLE_CAPTIONS, SAMPLE_MP4, SAMPLE_WEBM } from '../shared/sampleVideo';

/**
 * A video with its own buttons, the same in every browser.
 *
 * - The buttons lie over the foot of the picture: play, back and on by 10 seconds, the line of the time, the
 *   volume, the speed, and full screen. Captions, the browser's small window and the theater view come when they apply
 * - While it plays they go out of sight. The mouse, a tap or the keyboard brings them back. A tap does not pause
 * - While it loads it says so in the middle, and the line shows how far it is loaded
 * - The keys are the ones of video sites: Space or K, J and L, the arrows, M, F, C, the digits, `<` and `>`
 * - Give `sources` in several formats and the browser plays the first it can. When it can play none, the
 *   player says which formats they were and offers the file to download
 */
const meta: Meta<VideoProps> = {
  title: 'Pictures, video and sound/Video',
  id: 'components-video',
  parameters: { place: 560 },
  component: Video,
  args: {
    title: 'A square on its way',
    sources: [
      { src: SAMPLE_WEBM, type: 'video/webm' },
      { src: SAMPLE_MP4, type: 'video/mp4' },
    ],
  },
  argTypes: {
    sources: { control: false },
    tracks: { control: false },
    fallback: { control: false },
    attach: { control: false },
  },
  decorators: [(Story) => <div style={{ maxWidth: '560px' }}>{Story()}</div>],
};
export default meta;

export const Default: StoryObj<VideoProps> = {
  play: inEnglish(async ({ canvas, canvasElement, userEvent }) => {
    const video = canvasElement.querySelector('video');
    await waitFor(() => expect(video?.readyState).toBeGreaterThan(0));
    await userEvent.click(canvas.getByRole('button', { name: 'Forward 10 seconds' }));
    await waitFor(() => expect(video?.currentTime).toBeGreaterThan(7));
    await userEvent.click(canvas.getByRole('button', { name: 'Back 10 seconds' }));
    await waitFor(() => expect(video?.currentTime).toBe(0));
    await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible();
  }),
};

/** `tracks` are captions or subtitles as WebVTT. A menu turns them on, and so does the C key. */
export const Captions: StoryObj<VideoProps> = {
  args: { tracks: [{ src: SAMPLE_CAPTIONS, lang: 'en', label: 'English', shown: true }] },
};

function Wide(args: VideoProps) {
  const [theater, setTheater] = useState(false);
  return (
    <div style={{ maxWidth: theater ? 'none' : '420px' }}>
      <Video {...args} theater={theater} onTheaterChange={setTheater} />
    </div>
  );
}

/** With `onTheaterChange` there is a theater button. The page makes the player wide: here its box loses its width. */
export const Theater: StoryObj<VideoProps> = {
  decorators: [],
  render: (args) => <Wide {...args} />,
  play: inEnglish(async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Theater view' });
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }),
};

/** While data is on its way. Here a library took the file over and never brings it. */
export const Loading: StoryObj<VideoProps> = {
  args: {
    sources: [{ src: 'data:video/x-msvideo;base64,AAAA', type: 'video/x-msvideo' }],
    attach: () => () => undefined,
  },
  play: inEnglish(async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[role="status"]')).toHaveTextContent('Loading…'),
    );
  }),
};

/** A format no browser plays: the player says which it was, and offers the file. */
export const CannotPlay: StoryObj<VideoProps> = {
  args: { sources: [{ src: 'data:video/x-msvideo;base64,AAAA', type: 'video/x-msvideo' }] },
  play: inEnglish(async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByText('This browser cannot play this video (AVI).')).toBeVisible(),
    );
    await expect(canvas.getByRole('link', { name: 'Download' })).toBeVisible();
  }),
};
