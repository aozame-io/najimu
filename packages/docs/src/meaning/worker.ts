/**
 * Finds the pages with a similar meaning, in the browser and beside the page, which goes on while the model works. The
 * model is loaded with the first question. The browser keeps it, so that only what has changed is loaded again.
 */
import { createEncoder, type Model } from './encoder';
import { INDEX, type Answer, type Ask, type Files } from './files';
import { nearest } from './nearest';

/** So many pages. */
const SHOWN = 3;

const send = (found: Answer): void => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- that of a worker takes none
  globalThis.postMessage(found);
};

/** A private window may keep nothing: it loads everything each time. */
async function openStore(name: string): Promise<Cache | undefined> {
  try {
    return await caches.open(name);
  } catch {
    return undefined;
  }
}

type Place = { home: string; store: Cache | undefined };

async function take(name: string, { home, store }: Place): Promise<Response> {
  // Only by its name, for the versions of a site (`/main/`) to share it
  const key = new URL(`/${name}`, home);
  const kept = await store?.match(key);
  if (kept !== undefined) return kept;
  const response = await fetch(new URL(name, home), { priority: 'low' });
  if (!response.ok) throw new Error(`${name}: ${String(response.status)}`);
  try {
    await store?.put(key, response.clone());
  } catch {
    // There is no room. What was loaded is used all the same
  }
  return response;
}

/** Of those that an earlier build made. */
async function forget(names: ReadonlySet<string>, store: Cache | undefined): Promise<void> {
  if (store === undefined) return;
  const kept = await store.keys();
  const old = kept.filter(({ url }) => !names.has(new URL(url).pathname.slice(1)));
  await Promise.all(old.map((request) => store.delete(request)));
}

async function load({ home, cache }: Ask) {
  const [response, store] = await Promise.all([
    fetch(new URL(INDEX, home), { cache: 'no-cache' }),
    openStore(cache),
  ]);
  if (!response.ok) throw new Error(`${INDEX}: ${String(response.status)}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same build wrote the file
  const files = (await response.json()) as Files;
  const unpacked = async (name: string): Promise<Response> => {
    const { body } = await take(name, { home, store });
    return new Response(body?.pipeThrough(new DecompressionStream('gzip')));
  };
  const bytes = async (name: string): Promise<Uint8Array<ArrayBuffer>> => {
    const file = await unpacked(name);
    return file.bytes();
  };
  const list = async (name: string): Promise<string[]> => {
    const file = await unpacked(name);
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- as above
    return (await file.json()) as string[];
  };
  const [runtime, encoder, words, steps, names, vectors] = await Promise.all([
    bytes(files.runtime),
    bytes(files.encoder),
    bytes(files.words),
    bytes(files.steps),
    list(files.names),
    bytes(files.vectors),
  ]);
  const model: Model = { runtime, encoder, words, steps: new Float32Array(steps.buffer), names };
  const embed = await createEncoder(model);
  const { rows, ...others } = files;
  await forget(new Set([...Object.values(others), ...Object.values(rows)]), store);
  return {
    embed,
    vectors: new Int8Array(vectors.buffer),
    rowsIn: (language: string) => list(rows[language] ?? language),
  };
}

let loading: ReturnType<typeof load> | undefined;
const lists = new Map<string, Promise<string[]>>();
let latest = 0;

async function answer(ask: Ask): Promise<void> {
  const { id, language, text, here, worded } = ask;
  latest = id;
  try {
    loading ??= load(ask);
    const { embed, vectors, rowsIn } = await loading;
    const list = lists.get(language) ?? rowsIn(language);
    lists.set(language, list);
    const rows = await list;
    // Only the last question, of those that came while it was loading
    if (id !== latest || text === '') return;
    const near = nearest(await embed(text), vectors, rows, { count: SHOWN + 1, here, worded });
    send({ type: 'near', id, found: near.filter((found) => found !== '').slice(0, SHOWN) });
  } catch (error) {
    console.error(error);
    send({ type: 'failed' });
  }
}
globalThis.addEventListener('message', ({ data }: MessageEvent<Ask>) => {
  void answer(data);
});
