/**
 * Turns text into a list of numbers that is near to that of a text with a similar meaning, in any language. The build
 * and the browser both run it. The model (./model.ts) comes without its table of words: only the rows of the words that
 * are in the text are given to it.
 */
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';

import { DIMENSIONS } from './files';

/** The input that takes the rows of the table. */
const WORDS_INPUT = 'embeddings.tok_embeddings.weight_quantized';
/** Row 0 is the start of a text and row 1 its end. The words come after them. */
export const FIRST_WORD = 2;
/** What stands for 0 in the table that the model was made with. */
const ZERO = 128;
/** The model reads so many words of a text. */
const LONGEST = 160;
const HALF = DIMENSIONS / 2;

export type Model = {
  /** ONNX Runtime. */
  runtime: Uint8Array<ArrayBuffer>;
  encoder: Uint8Array<ArrayBuffer>;
  /** The table of words, two values in a byte. */
  words: Uint8Array<ArrayBuffer>;
  /** How much one step of these values is, for each row. */
  steps: Float32Array<ArrayBuffer>;
  /** The words in the order of the table. */
  names: readonly string[];
};

export type Embed = (text: string) => Promise<Float32Array>;

/** Cuts a word into parts that the table has: joins neighbors, those that come first in the table before the others. */
function split(word: string, order: ReadonlyMap<string, number>): string[] {
  // oxlint-disable-next-line typescript/no-misused-spread -- the table counts code points as letters too
  const parts = [...word];
  // oxlint-disable-next-line no-restricted-syntax -- each join changes what can be joined next
  while (parts.length > 1) {
    const ranks = parts.map((part, i) => order.get(part + (parts[i + 1] ?? '\0')) ?? Infinity);
    const best = Math.min(...ranks);
    if (best === Infinity) break;
    const at = ranks.indexOf(best);
    parts.splice(at, 2, `${parts[at] ?? ''}${parts[at + 1] ?? ''}`);
  }
  return parts;
}

/** The same direction with the length 1. */
function unit(values: Float32Array): Float32Array {
  const length = Math.hypot(...values);
  return length === 0 ? values : values.map((value) => value / length);
}

export async function createEncoder(model: Model): Promise<Embed> {
  // Threads need headers that a static host such as GitHub Pages does not send
  env.wasm.numThreads = 1;
  env.wasm.wasmBinary = model.runtime.buffer;
  const session = await InferenceSession.create(model.encoder, { executionProviders: ['wasm'] });
  const order = new Map(model.names.map((name, i) => [name, i]));

  return async (text) => {
    const words = text
      .trim()
      .split(/\s+/u)
      .flatMap((word) => split(`▁${word}`, order))
      .flatMap((word) => order.get(word) ?? [])
      .slice(0, LONGEST);
    const rows = [0, ...words.map((word) => word + FIRST_WORD), 1];
    const table = new Uint8Array(rows.length * DIMENSIONS);
    rows.forEach((row, i) => {
      const step = model.steps[row] ?? 0;
      model.words.subarray(row * HALF, (row + 1) * HALF).forEach((pair, k) => {
        table[i * DIMENSIONS + k * 2] = Math.round(((pair & 15) - 7) * step) + ZERO;
        table[i * DIMENSIONS + k * 2 + 1] = Math.round(((pair >> 4) - 7) * step) + ZERO;
      });
    });
    const size = [1, rows.length];
    const { last_hidden_state: output } = await session.run({
      input_ids: new Tensor('int64', BigInt64Array.from(rows.keys(), BigInt), size),
      attention_mask: new Tensor('int64', new BigInt64Array(rows.length).fill(1n), size),
      [WORDS_INPUT]: new Tensor('uint8', table, [rows.length, DIMENSIONS]),
    });
    const sum = new Float32Array(DIMENSIONS);
    if (output?.data instanceof Float32Array)
      output.data.forEach((value, i) => {
        sum[i % DIMENSIONS] = (sum[i % DIMENSIONS] ?? 0) + value;
      });
    return unit(sum);
  };
}
