/** The browser's eyedropper, which reads any pixel of the screen (Chrome and Edge on a computer). */
import { toRgba, type Rgba } from './contrast';

/** What `pickPixel` can be told. */
export type PickPixelOptions = {
  /** Calls it off. */
  signal?: AbortSignal | undefined;
};

type Dropper = new () => {
  open: (options?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }>;
};

const isDropper = (value: unknown): value is Dropper => typeof value === 'function';

/**
 * Lets the user take the color of any pixel on the screen, with the eyedropper of the browser: `'none'` when
 * they gave up, `'unsupported'` in a browser without one. Call it from a click. `pickColor` goes on with
 * `pointAtColor` there.
 */
export async function pickPixel({ signal }: PickPixelOptions = {}): Promise<
  Rgba | 'none' | 'unsupported'
> {
  const EyeDropper: unknown = Reflect.get(globalThis, 'EyeDropper');
  if (!isDropper(EyeDropper)) return 'unsupported';
  try {
    const { sRGBHex } = await new EyeDropper().open(signal === undefined ? {} : { signal });
    return toRgba(sRGBHex) ?? 'none';
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError' ? 'none' : 'unsupported';
  }
}
