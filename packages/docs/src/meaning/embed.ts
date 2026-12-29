/** The worker of a build: `embedAll` (./write.ts) starts one for each core. */
import { createEncoder, type Model } from './encoder';

export type Work = { model: Model; texts: readonly string[] };

async function embedAll({ model, texts }: Work): Promise<Float32Array[]> {
  const embed = await createEncoder(model);
  const vectors: Float32Array[] = [];
  // oxlint-disable-next-line no-restricted-syntax -- one model can do one text at a time
  for (const text of texts) {
    // oxlint-disable-next-line no-await-in-loop -- as above
    vectors.push(await embed(text));
  }
  return vectors;
}

async function answer(work: Work): Promise<void> {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
  globalThis.postMessage(await embedAll(work));
}
globalThis.addEventListener('message', ({ data }: MessageEvent<Work>) => {
  void answer(data);
});
