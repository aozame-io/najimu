/** The decoding itself, in a worker or in the page. */
import { decode, decodePreview, readInfo } from 'heifer-js';

/** 16 megapixels at most: what a phone's browser still gives a canvas. */
const LIMIT = 4096;

export async function toPicture(bytes: Uint8Array<ArrayBuffer>): Promise<Blob> {
  const { width, height, hasAlpha } = await readInfo(bytes);
  const picture = await (Math.max(width, height) > LIMIT
    ? decodePreview(bytes, { maxWidth: LIMIT, maxHeight: LIMIT })
    : decode(bytes));
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  const context = canvas.getContext('2d');
  if (context === null) throw new Error('no canvas');
  context.putImageData(new ImageData(picture.data, picture.width, picture.height), 0, 0);
  return canvas.convertToBlob({ type: hasAlpha ? 'image/webp' : 'image/jpeg', quality: 0.92 });
}
