/**
 * The model of the search by meaning, for the build. It is 25 MB, so it is not in the package: a build gets it once and
 * keeps it. It is taken only when it is exactly the one named here.
 *
 * It is `hotchpotch/bekko-embedding-v1-a8m` (MIT License), made smaller for browsers: only the words of Japanese and
 * Chinese and the most usual ones in Latin letters, in 4 bits each. `scripts/site/searchModel.ts` in the repository does that.
 */
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Model } from './encoder';
import { DIMENSIONS, FIRST_WORD } from './files';

const FROM =
  'https://raw.githubusercontent.com/aozame-io/najimu/9654a5c588d2e84e4176719d8cfdd63540f51331/';
/** The files with their SHA-256. */
const FILES = {
  'encoder.onnx': '4566bff76231c819c5394c03f5b1d7fd212c2dc116d919b283ca4c0579881754',
  'words.bin': 'fcb3c629d0ad304611fd9c52c6b570e3611dcf0069058375d0a33ad4ba65773c',
  'steps.bin': '9ab6bdd804625569be33276e886313e429b92124a80142887958935c6d1bec32',
  'words.txt': 'efcfd2a33765c91e72efd81bf39270a8aa9900d9e5bddf55c0c59d59fff470a0',
};
type Name = keyof typeof FILES;

const RUNTIME = 'onnxruntime-web';
const TRIES = 3;

const isRight = (name: Name, bytes: Uint8Array): boolean =>
  new Bun.CryptoHasher('sha256').update(bytes).digest('hex') === FILES[name];

async function download(name: Name, tries = TRIES): Promise<Uint8Array<ArrayBuffer>> {
  try {
    const response = await fetch(FROM + name);
    if (!response.ok) throw new Error(String(response.status));
    const bytes = await response.bytes();
    if (!isRight(name, bytes)) throw new Error('it is not the file it should be');
    return bytes;
  } catch (error) {
    if (tries <= 1)
      throw new Error(`search.meaning: ${FROM}${name} could not be loaded`, { cause: error });
    await Bun.sleep(1000);
    return download(name, tries - 1);
  }
}

async function take(name: Name, folder: string): Promise<Uint8Array<ArrayBuffer>> {
  const kept = Bun.file(join(folder, name));
  if (await kept.exists()) {
    const bytes = await kept.bytes();
    if (isRight(name, bytes)) return bytes;
  }
  const bytes = await download(name);
  await Bun.write(kept, bytes);
  return bytes;
}

/** The file of ONNX Runtime, which the project installs: hardly any site needs its 150 MB. */
export function runtimeFile(): string {
  try {
    return fileURLToPath(import.meta.resolve(`${RUNTIME}/ort-wasm-simd-threaded.wasm`));
  } catch (error) {
    throw new Error(`search.meaning needs ${RUNTIME}: bun add --dev ${RUNTIME}`, { cause: error });
  }
}

/** Marks a word that a question can use too. */
const COMMON = '+';

/** With fewer words. A browser loads it, and a question is mostly in usual ones. */
export function smaller(model: Model, isKept: (word: number) => boolean): Model {
  const kept = [...model.names.keys()].filter(isKept);
  const rows = [
    ...Array.from({ length: FIRST_WORD }, (_, i) => i),
    ...kept.map((i) => i + FIRST_WORD),
  ];
  const width = DIMENSIONS / 2;
  const words = new Uint8Array(rows.length * width);
  rows.forEach((row, i) => {
    words.set(model.words.subarray(row * width, (row + 1) * width), i * width);
  });
  return {
    ...model,
    words,
    steps: Float32Array.from(rows, (row) => model.steps[row] ?? 0),
    names: kept.map((i) => model.names[i] ?? ''),
  };
}

/** One for the texts of the pages, and one for the questions, whose numbers can be compared. */
export type Models = { pages: Model; questions: Model };

/** Reads the model from `folder`, and gets what is not there yet. */
export async function readModel(folder: string): Promise<Models> {
  const [runtime, encoder, words, steps, names] = await Promise.all([
    Bun.file(runtimeFile()).bytes(),
    take('encoder.onnx', folder),
    take('words.bin', folder),
    take('steps.bin', folder),
    take('words.txt', folder),
  ]);
  const marked = new TextDecoder().decode(names).split('\n');
  const pages: Model = {
    runtime,
    encoder,
    words,
    steps: new Float32Array(steps.buffer),
    names: marked.map((name) => name.slice(1)),
  };
  return { pages, questions: smaller(pages, (i) => marked[i]?.startsWith(COMMON) === true) };
}
