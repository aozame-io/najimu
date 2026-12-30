import { type ImageDecode, useImageDecode } from '#ui/internal';

/** The files to choose from. Some systems do not know HEIC as pictures, and would not let the person choose it. */
export function useAccept(given: string | undefined, decode: ImageDecode | undefined): string {
  const canDecode = useImageDecode(decode) !== undefined;
  return given ?? (canDecode ? 'image/*,.heic,.heif' : 'image/*');
}
