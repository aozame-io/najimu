/** Any picture that failed is asked for, also one that is gone or of another format: the first bytes tell. */

/** `ftyp` boxes are far shorter. */
const HEAD = 1024;
/** The brands of HEVC pictures. `mif1` says only that it is HEIF, which AVIF is too. */
const HEVC = /^(?:hei[cxms]|hev[cxms])$/u;
const HEIF = /^(?:mif[12]|msf1)$/u;
const AV1 = /^avi[fs]$/u;

/** Whether the first bytes are those of a HEIC file. `undefined` when more of them are needed. */
export function isHeicHead(bytes: Uint8Array): boolean | undefined {
  if (bytes.length < 12) return undefined;
  const text = (from: number, to: number): string =>
    String.fromCodePoint(...bytes.subarray(from, to));
  if (text(4, 8) !== 'ftyp') return false;
  const length = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0);
  if (length < 16 || length > HEAD) return false;
  if (bytes.length < length) return undefined;
  // The main brand, four bytes for its version, and the others
  const brands = text(8, length).match(/[\s\S]{4}/gu) ?? [];
  brands.splice(1, 1);
  return (
    brands.some((brand) => HEVC.test(brand)) ||
    (brands.some((brand) => HEIF.test(brand)) && !brands.some((brand) => AV1.test(brand)))
  );
}

/** The bytes of the file. What is no HEIC is not loaded to its end. */
export async function fetchHeic(src: string): Promise<Uint8Array<ArrayBuffer>> {
  const answer = await fetch(src);
  if (!answer.ok || answer.body === null) throw new Error(`no picture (${String(answer.status)})`);
  const reader = answer.body.getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let isHeic: boolean | undefined;
  /* oxlint-disable no-await-in-loop -- the parts come one after the other */
  // oxlint-disable-next-line no-restricted-syntax, typescript/no-unnecessary-condition -- until the last part
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    isHeic ??= isHeicHead(parts.length === 1 ? value : await joined(parts));
    if (isHeic === false) {
      await reader.cancel();
      break;
    }
  }
  /* oxlint-enable no-await-in-loop */
  if (isHeic !== true) throw new Error('no HEIC file');
  return joined(parts);
}

const joined = async (parts: Uint8Array<ArrayBuffer>[]): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(await new Blob(parts).arrayBuffer());
