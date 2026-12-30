/**
 * The files a decoder made, one for all places that show the same picture: a photo in a grid, large over
 * the page and as an avatar is decoded once. A file is let go of with the last place that shows it.
 */
import type { ImageDecode } from '#core/internal';

type Kept = { address: Promise<string>; places: number };

export type Held = {
  address: Promise<string>;
  /** This place does not show it any more. */
  release: () => void;
};

const kept = new WeakMap<ImageDecode, Map<string, Kept>>();

async function make(decode: ImageDecode, src: string): Promise<string> {
  const made = await decode(src);
  return typeof made === 'string' ? made : URL.createObjectURL(made);
}

async function letGo({ address }: Kept): Promise<void> {
  const made = await address.catch(() => '');
  if (made.startsWith('blob:')) URL.revokeObjectURL(made);
}

export function holdDecoded(decode: ImageDecode, src: string): Held {
  const files = kept.get(decode) ?? new Map<string, Kept>();
  kept.set(decode, files);
  const file = files.get(src) ?? { address: make(decode, src), places: 0 };
  files.set(src, file);
  file.places += 1;
  let isHeld = true;
  return {
    address: file.address,
    release: () => {
      if (!isHeld) return;
      isHeld = false;
      file.places -= 1;
      if (file.places > 0) return;
      files.delete(src);
      void letGo(file);
    },
  };
}
