/** Reading a picture file in the browser: it is drawn once, made smaller where it is large. Nothing is sent anywhere. */

/** Turns a file the browser could not show into one it can: an address, or the bytes of a PNG, a JPEG or a WebP. */
export type ImageDecode = (src: string) => Promise<string | Blob>;

/** A picture that was read: drawn the right way up, no side longer than the limit. */
export type ReadPicture = {
  width: number;
  height: number;
  /** What the pixels are taken from. */
  canvas: HTMLCanvasElement;
};

/** A file, or an address the page may read: its own, or one that is sent with CORS headers. */
export type PictureFile = Blob | string;

/**
 * Why a picture cannot be shown. `unsupported`: this browser does not open the format, as with HEIC
 * outside Safari. `unreadable`: it is broken, it is not a picture, or it did not arrive.
 */
export type PictureError = { kind: 'unsupported'; format: string } | { kind: 'unreadable' };

export type PictureType = 'image/webp' | 'image/jpeg' | 'image/png';

/** The formats every browser of today opens. For the others, the failure is the browser's, not the file's. */
const OPENED = /^image\/(?:png|jpeg|webp|gif|avif|bmp|svg\+xml|x-icon|vnd\.microsoft\.icon|apng)$/u;
const OPENED_ENDING = /\.(?:png|jpe?g|webp|gif|avif|bmp|svg|ico)$/iu;

/** The name of the format, as people know it: `HEIC`, `TIFF`. `''` for a file that says nothing. */
export function formatOf(file: PictureFile): string {
  if (typeof file === 'string') return '';
  const [, ending = ''] = /\.(\w{2,5})$/u.exec('name' in file ? String(file.name) : '') ?? [];
  const [, type = ''] = /^image\/(?:x-)?([\w.+-]+)$/u.exec(file.type) ?? [];
  return (type === '' ? ending : type).toUpperCase();
}

/** What to tell about a file that the browser did not show. */
export function whyNot(file: PictureFile): PictureError {
  if (typeof file === 'string') return { kind: 'unreadable' };
  const name = 'name' in file ? String(file.name) : '';
  const format = formatOf(file);
  const isKnown =
    file.type === '' ? name === '' || OPENED_ENDING.test(name) : OPENED.test(file.type);
  // Text, a PDF: no picture at all
  const isPicture = file.type === '' || file.type.startsWith('image/');
  return isKnown || !isPicture || format === ''
    ? { kind: 'unreadable' }
    : { kind: 'unsupported', format };
}

/** Other pages' files are asked for without cookies, so that their pixels may be read. */
const isOwn = (address: string): boolean => /^(?:data|blob):/u.test(address);

function load(address: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!isOwn(address)) img.crossOrigin = 'anonymous';
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', () => reject(new Error('no picture')));
    img.decoding = 'async';
    img.src = address;
  });
}

/**
 * Reads the picture and draws it, the right way up (the browser turns a photo as its EXIF data
 * says), with no side longer than `limit` pixels. Rejects with a `PictureError`. `decode` is the
 * app's own decoder: it is asked once, and only for a file that the browser did not show.
 */
export async function readPicture(
  file: PictureFile,
  limit: number,
  decode?: ImageDecode,
): Promise<ReadPicture> {
  // The addresses that are made here, to be given back when the picture is drawn
  const own: string[] = [];
  const addressOf = (picture: PictureFile): string => {
    if (typeof picture === 'string') return picture;
    const made = URL.createObjectURL(picture);
    own.push(made);
    return made;
  };
  try {
    const address = addressOf(file);
    const img = await load(address).catch(async (error: unknown) => {
      if (decode === undefined) throw error;
      return load(addressOf(await decode(address)));
    });
    const { naturalWidth, naturalHeight } = img;
    // A drawing without a size of its own has none to cut from
    if (naturalWidth === 0 || naturalHeight === 0) throw new Error('no size');
    const scale = Math.min(1, limit / Math.max(naturalWidth, naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('no canvas');
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    // The large one is not kept
    img.src = '';
    return { canvas, width: canvas.width, height: canvas.height };
  } catch {
    // oxlint-disable-next-line typescript/only-throw-error -- the reason is data for the page, not a fault of the code
    throw whyNot(file);
  } finally {
    own.forEach((made) => {
      URL.revokeObjectURL(made);
    });
  }
}
