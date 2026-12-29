/**
 * The model of the search by meaning, for the build. It is 15 MB, so it is not in the package: a build gets it once and
 * keeps it. It is taken only when it is exactly the one named here.
 *
 * It is `hotchpotch/bekko-embedding-v1-a8m` (MIT License), made smaller for browsers: only the most usual words of
 * English, Japanese and Chinese, in 4 bits each. `scripts/searchModel.ts` beside it on GitHub does that.
 */
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Model } from './encoder';

const FROM =
  'https://raw.githubusercontent.com/aozame-io/soroe/06a48467053b61940b51a698c6d853447e8de8e03f58a085a8db4bc6b056c710/site/search/model/';
/** The files with their SHA-256. */
const FILES = {
  'encoder.onnx': '4566bff76231c819c5394c03f5b1d7fd212c2dc116d919b283ca4c0579881754',
  'words.bin': '2b758900d31420509b6c086f5a4582868f75ddc45d62e918dbcf98d1350f88f5',
  'steps.bin': 'db363a40c0e294fcce9eb28fb4738501e5e2ecc7ce6816495b3bced36a7a9176',
  'words.txt': 'ea574528e1d959323210706932a216b668e04b4c253176136b0261b6c61a19b2',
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

/** Reads the model from `folder`, and gets what is not there yet. */
export async function readModel(folder: string): Promise<Model> {
  const [runtime, encoder, words, steps, names] = await Promise.all([
    Bun.file(runtimeFile()).bytes(),
    take('encoder.onnx', folder),
    take('words.bin', folder),
    take('steps.bin', folder),
    take('words.txt', folder),
  ]);
  return {
    runtime,
    encoder,
    words,
    steps: new Float32Array(steps.buffer),
    names: new TextDecoder().decode(names).split('\n'),
  };
}
