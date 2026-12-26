/** An element of the page as a picture: with pixels, or as shapes and text. */
import { domToCanvas } from 'modern-screenshot';

import { blobOf } from './blob';
import { download } from './download';
import { oneLine } from './oneLine';
import { placed } from './placed';
import { scaleOf } from './size';
import type { Skipped } from './skipped';
import { toVector } from './vector';

export type PictureFormat = 'png' | 'webp' | 'svg';

/** A part of the page in its own pixels, from its left top corner, however far it is scrolled. */
export type PictureArea = { x: number; y: number; width: number; height: number };

export type PictureOptions = {
  /**
   * `svg` has shapes and text that a design tool can take apart, but not everything CSS can paint. The
   * others look like the page. Not every browser writes `webp`. Default: `png`.
   */
  format?: PictureFormat | undefined;
  /**
   * The part of the page that the picture shows, of what is in the element. Give it with
   * `document.documentElement` for a part of the whole page, dialogs included. Default: that of the element.
   */
  area?: PictureArea | undefined;
  /** Pixels of the picture for one of the page. A very large picture gets fewer: see `maxPixels`. Default: 2. */
  scale?: number | undefined;
  /**
   * How many pixels a `png` or a `webp` has at most, all together. The default, 4096 × 4096, is the most that
   * an iPhone draws. Other browsers draw more, so that a long page can stay sharp.
   */
  maxPixels?: number | undefined;
  /** Space around it, in pixels of the page, so that a shadow is in the picture. Default: 0. */
  margin?: number | undefined;
  /** A CSS color behind it. Without one, it is see-through where the element paints nothing. */
  background?: string | undefined;
};

export type Picture = {
  blob: Blob;
  /** What the element has and an SVG cannot show. Empty for the other formats. */
  skipped: Skipped[];
};

/** The browsers of an iPhone draw no canvas with more pixels than 4096 on a side. */
const MOST_PIXELS = 4096 ** 2;

/** The color of the whole window: that of `<html>`, or else of `<body>`. Undefined where neither has one. */
function pageColor(): string | undefined {
  return [document.documentElement, document.body]
    .map((element) => getComputedStyle(element).backgroundColor)
    .find((color) => color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)');
}

/** Makes a picture of an element as it is on the page now, with everything in it. */
export async function pictureOf(
  element: Element,
  {
    format = 'png',
    area,
    scale = 2,
    maxPixels = MOST_PIXELS,
    margin = 0,
    background,
  }: PictureOptions = {},
): Promise<Picture> {
  const rect = element.getBoundingClientRect();
  // From here on in the coordinates of the window, as the boxes of the elements are
  const left = (area === undefined ? rect.left : area.x - scrollX) - margin;
  const top = (area === undefined ? rect.top : area.y - scrollY) - margin;
  const shown = area ?? rect;
  if (!(shown.width > 0 && shown.height > 0))
    throw new Error(
      area === undefined
        ? 'The element takes no room on the page, so there is nothing to make a picture of'
        : 'The area is empty, so there is nothing to make a picture of',
    );
  const width = Math.ceil(shown.width + margin * 2);
  const height = Math.ceil(shown.height + margin * 2);
  if (format === 'svg') {
    const { svg, skipped } = await toVector(
      { x: left, y: top, w: width, h: height },
      background,
      element,
    );
    return { blob: new Blob([svg], { type: 'image/svg+xml' }), skipped };
  }
  const { filter, onCloneNode } = oneLine();
  const places = placed(element, { left, top });
  const canvas = await domToCanvas(element, {
    width,
    height,
    scale: scaleOf({ format, width, height, scale, maxPixels }),
    backgroundColor:
      (element === document.documentElement ? pageColor() : undefined) ?? background ?? null,
    style: {
      // The library paints the color behind it over the element's own
      backgroundColor: getComputedStyle(element).backgroundColor,
      boxSizing: 'border-box',
      width: `${String(rect.width)}px`,
      height: `${String(rect.height)}px`,
      // Moves the element so that the area is at the corner of the picture
      margin: `${String(rect.top - top)}px 0 0 ${String(rect.left - left)}px`,
    },
    features: { restoreScrollPosition: true },
    filter: (node) => {
      places.onNode(node);
      return filter(node);
    },
    onCloneEachNode: places.onCopy,
    onCloneNode: (copy) => {
      onCloneNode(copy);
      places.onWhole(copy);
    },
  });
  return { blob: await blobOf(canvas, format), skipped: [] };
}

/** Makes the picture and lets the browser save it as `name` with the ending of the format. */
export async function savePicture(
  element: Element,
  name: string,
  options: PictureOptions = {},
): Promise<Skipped[]> {
  const { blob, skipped } = await pictureOf(element, options);
  download(blob, `${name}.${options.format ?? 'png'}`);
  return skipped;
}
