import { formatColor } from './color';
import type { Rgba } from './contrast';
import { pickPixel, type PickPixelOptions } from './pixel';
import { startPointing, type Picked } from './pointer';
import { sayWith, type PageToolOptions } from './say';

export type PickedColor = {
  /** `#rrggbb`, or `#rrggbbaa` for a color that lets through what is behind it. */
  hex: string;
  color: Rgba;
  /** What the element uses it for, when it was read from an element. */
  use?: Picked['use'];
  /** The element it was read from. */
  element?: Element;
};

export type PickOptions = PageToolOptions & PickPixelOptions;

/**
 * Lets the user take the color of an element that they point at, in any browser. It reads styles, not
 * pixels, so it cannot see into pictures and gradients. `undefined` when they gave up.
 */
export function pointAtColor({ words, signal }: PickOptions = {}): Promise<
  PickedColor | undefined
> {
  if (signal?.aborted === true) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const giveUp = (): void => {
      stop();
      resolve(undefined);
    };
    const stop = startPointing((picked, element) => {
      signal?.removeEventListener('abort', giveUp);
      resolve(
        picked === undefined || element === undefined
          ? undefined
          : { hex: formatColor(picked.color, 'HEX'), ...picked, element },
      );
    }, sayWith(words));
    signal?.addEventListener('abort', giveUp, { once: true });
  });
}

/**
 * Lets the user take a color: from any pixel where the browser has an eyedropper, and else (Firefox,
 * Safari) from the element they point at. `undefined` when they gave up. Call it from a click.
 */
export async function pickColor(options: PickOptions = {}): Promise<PickedColor | undefined> {
  const { signal } = options;
  const pixel = await pickPixel({ signal });
  if (pixel === 'none' || signal?.aborted === true) return undefined;
  if (pixel === 'unsupported') return pointAtColor(options);
  return { hex: formatColor(pixel, 'HEX'), color: pixel };
}
