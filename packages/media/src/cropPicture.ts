/**
 * Writing a part of a picture as a new file. It is drawn from what `readPicture` gives: nothing of the
 * file but its pixels gets out, so not where and when a photo was taken. Nothing is sent anywhere.
 */
import type { PictureType, ReadPicture } from '#ui/internal';

import { outSize, placing, type Crop } from './cropMath';

export type CropOutput = {
  /** In pixels. Left out, every pixel of the picture that is in the frame. The height follows from the shape. */
  width?: number;
  /** The format, or several, the best first: a browser that cannot write one takes the next. Else a PNG. */
  type?: PictureType | readonly PictureType[];
  /** From 0 to 1, for WebP and JPEG. */
  quality?: number;
  /** What shows through where the picture is clear, in a JPEG, which has no clear pixels. Any CSS color. */
  background?: string;
};

/** Draws the crop of the picture into all of a canvas. The preview and the file are drawn by this. */
export function drawCrop(
  canvas: HTMLCanvasElement,
  source: ReadPicture,
  crop: Crop,
  ratio: number,
  background?: string,
): void {
  const context = canvas.getContext('2d');
  if (context === null) return;
  const out = { width: canvas.width, height: canvas.height };
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, out.width, out.height);
  if (background !== undefined) {
    context.fillStyle = background;
    context.fillRect(0, 0, out.width, out.height);
  }
  context.imageSmoothingQuality = 'high';
  context.setTransform(...placing(crop, source, ratio, out));
  context.drawImage(source.canvas, 0, 0);
}

const written = (canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });

/**
 * The crop as a new file. Its `type` says which format was written: a browser writes a PNG where it
 * cannot write what was asked for.
 */
export async function writeCrop(
  source: ReadPicture,
  crop: Crop,
  ratio: number,
  output: CropOutput = {},
): Promise<Blob> {
  const { type = 'image/png', quality, background = 'white' } = output;
  const canvas = document.createElement('canvas');
  const size = outSize(crop, source, ratio, output.width);
  canvas.width = size.width;
  canvas.height = size.height;
  let last: Blob | null = null;
  // oxlint-disable-next-line no-restricted-syntax -- the next format is tried only when this one was not written
  for (const wanted of typeof type === 'string' ? [type] : type) {
    drawCrop(canvas, source, crop, ratio, wanted === 'image/jpeg' ? background : undefined);
    // oxlint-disable-next-line no-await-in-loop -- as above
    last = await written(canvas, wanted, quality);
    if (last?.type === wanted) return last;
  }
  // Read from another site without leave, or too large for this device
  if (last === null) throw new Error('The picture could not be written.');
  return last;
}
