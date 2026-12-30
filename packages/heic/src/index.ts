/**
 * Shows HEIC, the format of the photos of an iPhone, in the browsers that do not open it. For the
 * `UiProvider`: `decodeImage={decodeHeic}`. It has no framework in it, so any script can call it too.
 */
import { convert } from './convert';
import { fetchHeic } from './fetchHeic';

/**
 * Gets the address of a HEIC file, and gives a JPEG, or a WebP where parts of it can be seen through. It
 * is upright, its colors are sRGB, and no side is longer than 4,096 pixels. The place and the time in the
 * photo are not in it. Rejects when the file is no HEIC, is broken or does not arrive.
 *
 * The file is read in the browser and goes nowhere. What reads it, about 500 KB, loads with the first HEIC.
 */
export async function decodeHeic(src: string): Promise<Blob> {
  return convert(await fetchHeic(src));
}
