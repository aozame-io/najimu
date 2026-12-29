/**
 * Writes the files of the search by meaning. Each heading has a vector for its text in every language, and all of them
 * lead to it in the language of the reader: what one text does not say in the words of the question, another may.
 */
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

import type { Entry } from '../search';
import type { Work } from './embed';
import type { Model } from './encoder';
import { DIMENSIONS, FOLDER, INDEX, type Files } from './files';
import { readModel } from './model';

/** So many letters of a text. The model does not read more either. */
const READ = 1500;
const MOST_WORKERS = 8;
/** By its name in the package: this file may be in a bundle. */
const WORKER = fileURLToPath(import.meta.resolve('@najimu/docs/embed'));
const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const compress = promisify(gzip);

/** The entries of one page, by the key of the language. */
export type PageEntries = ReadonlyMap<string, readonly Entry[]>;

/** One text, and where it leads. */
type Row = {
  /** By the key of the language. */
  ids: ReadonlyMap<string, string>;
  text: string;
};

const partOf = (id: string): string => id.replace(/^[^#]*/u, '');
const textOf = ({ title, page, text }: Entry): string =>
  `${page === undefined ? title : `${page} > ${title}`}\n${text.slice(0, READ)}`;

/**
 * The texts of a page, with the same heading in each language. A translation with other headings than the original is
 * behind: its text does not count, and it is opened at the same `#…` where it has that, else on top.
 */
export function rowsOf(page: PageEntries, original: string): Row[] {
  const own = page.get(original) ?? [];
  return own.flatMap((entry, i) => {
    const ids = new Map<string, string>();
    // A page that is not translated has the same text twice
    const texts = new Set<string>();
    page.forEach((entries, language) => {
      const isSame = entries.length === own.length;
      const found = isSame
        ? entries[i]
        : (entries.find(({ id }) => partOf(id) === partOf(entry.id)) ?? entries[0]);
      if (found === undefined) return;
      ids.set(language, found.id);
      if (isSame) texts.add(textOf(found));
    });
    return [...texts].map((text) => ({ ids, text }));
  });
}

async function embedPart(work: Work): Promise<Float32Array[]> {
  const worker = new Worker(WORKER);
  const { promise, resolve, reject } = Promise.withResolvers<Float32Array[]>();
  worker.addEventListener('message', ({ data }: MessageEvent<Float32Array[]>) => {
    resolve(data);
  });
  worker.addEventListener('error', ({ message }) => {
    reject(new Error(message));
  });
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
  worker.postMessage(work);
  try {
    return await promise;
  } finally {
    worker.terminate();
  }
}

async function embedAll(model: Model, texts: readonly string[]): Promise<Float32Array[]> {
  const count = Math.min(availableParallelism(), MOST_WORKERS, texts.length);
  const parts = await Promise.all(
    Array.from({ length: count }, (_, i) =>
      embedPart({ model, texts: texts.filter((__, at) => at % count === i) }),
    ),
  );
  return texts.map((_, at) => parts[at % count]?.[Math.floor(at / count)] ?? new Float32Array());
}

/** One vector after the other, in 8 bits. All have the same scale, so which one is nearer stays the same. */
function pack(vectors: readonly Float32Array[]): Uint8Array {
  const largest = vectors.reduce(
    (most, vector) => vector.reduce((max, value) => Math.max(max, Math.abs(value)), most),
    Number.EPSILON,
  );
  const packed = new Int8Array(vectors.length * DIMENSIONS);
  vectors.forEach((vector, row) => {
    packed.set(
      vector.map((value) => Math.round((value / largest) * 127)),
      row * DIMENSIONS,
    );
  });
  return new Uint8Array(packed.buffer);
}

/** MIT asks for its notice wherever a copy goes, and the site has one of both. */
const LICENSES = `The search by meaning on this site uses:

- bekko-embedding-v1-a8m by hotchpotch, made smaller (fewer words, in 4 bits each)
  https://huggingface.co/hotchpotch/bekko-embedding-v1-a8m
- ONNX Runtime Web, Copyright (c) Microsoft Corporation
  https://github.com/microsoft/onnxruntime

Both are under the MIT License:

${MIT}
`;

type Options = {
  /** The key of the original language. */
  original: string;
  out: string;
  /** Keeps the model for the next build. */
  cache: string;
};

export async function writeMeaning(
  pages: readonly PageEntries[],
  { original, out, cache }: Options,
): Promise<void> {
  const rows = pages.flatMap((page) => rowsOf(page, original));
  const { pages: model, questions } = await readModel(join(cache, 'model'));
  const vectors = await embedAll(
    model,
    rows.map(({ text }) => text),
  );
  /** Packed here: a static host packs only the kinds of files it knows. */
  const put = async (kind: string, content: Uint8Array | string): Promise<string> => {
    const packed = await compress(content, { level: 9 });
    const hash = new Bun.CryptoHasher('sha256').update(packed).digest('hex').slice(0, 12);
    const name = `${kind}-${hash}.gz`;
    await Bun.write(join(out, FOLDER, name), packed);
    return name;
  };
  const languages = [...new Set(pages.flatMap((page) => [...page.keys()]))];
  const [runtime, encoder, words, steps, names, nears, ...lists] = await Promise.all([
    put('runtime', questions.runtime),
    put('encoder', questions.encoder),
    put('words', questions.words),
    put('steps', new Uint8Array(questions.steps.buffer)),
    put('names', JSON.stringify(questions.names)),
    put('vectors', pack(vectors)),
    ...languages.map((language) =>
      put(
        `rows-${language}`,
        // A language without the page has no place for it, and the rows must stay in order
        JSON.stringify(rows.map(({ ids }) => ids.get(language) ?? '')),
      ),
    ),
  ]);
  const files: Files = {
    runtime,
    encoder,
    words,
    steps,
    names,
    vectors: nears,
    rows: Object.fromEntries(languages.map((language, i) => [language, lists[i] ?? ''])),
  };
  await Promise.all([
    Bun.write(join(out, FOLDER, INDEX), JSON.stringify(files)),
    Bun.write(join(out, FOLDER, 'licenses.txt'), LICENSES),
  ]);
}
