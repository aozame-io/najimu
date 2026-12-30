/**
 * One photo after the other, in a worker. Some bundlers leave the worker out, and some pages forbid it
 * (`worker-src`): then the page does it itself, and stands still for the part of a second each takes.
 */
import type { Answer, Ask } from './worker';

type Bytes = Uint8Array<ArrayBuffer>;
type Convert = (bytes: Bytes) => Promise<Blob>;
/** What decodes, and what gives its memory back. */
type Decoder = { read: Convert; stop: () => void };

/** The memory of a decoder only grows, up to some 100 MB: it goes when no photo came for so long, in ms. */
const IDLE = 20_000;

/** Undefined where there is no worker. */
function startWorker(): Promise<Decoder | undefined> {
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      // Written like this, bundlers see it and take the file along
      // oxlint-disable-next-line unicorn/relative-url-style -- some look for the `./`
      worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    } catch {
      resolve(undefined);
      return;
    }
    const waiting = new Map<number, PromiseWithResolvers<Blob>>();
    let count = 0;
    const stop = (): void => {
      worker.terminate();
      waiting.forEach(({ reject }) => {
        reject(new Error('the decoder stopped'));
      });
      waiting.clear();
    };
    const read: Convert = (bytes) => {
      const work = Promise.withResolvers<Blob>();
      count += 1;
      waiting.set(count, work);
      const ask: Ask = { id: count, bytes };
      worker.postMessage(ask, [bytes.buffer]);
      return work.promise;
    };
    worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
      if (data === 'ready') {
        resolve({ read, stop });
        return;
      }
      const work = waiting.get(data.id);
      waiting.delete(data.id);
      if ('picture' in data) work?.resolve(data.picture);
      else work?.reject(new Error(data.error));
    });
    // Before it is ready, the file is not there or the page forbids it. After that, it broke down
    worker.addEventListener('error', () => {
      stop();
      resolve(undefined);
    });
  });
}

const inPage = async (): Promise<Decoder> => {
  const { toPicture } = await import('./toPicture');
  return { read: toPicture, stop: () => undefined };
};

let decoder: Promise<Decoder> | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let last: Promise<unknown> | undefined;

const start = async (): Promise<Decoder> => (await startWorker()) ?? inPage();

async function stopped(mine: Promise<Decoder>): Promise<void> {
  try {
    const { stop } = await mine;
    stop();
  } catch {
    // It never started
  }
}

async function next(bytes: Bytes): Promise<Blob> {
  clearTimeout(idle);
  decoder ??= start();
  const mine = decoder;
  /** The next photo starts another one. */
  const drop = (): void => {
    if (decoder === mine) decoder = undefined;
  };
  try {
    const { read, stop } = await mine;
    const picture = await read(bytes);
    idle = setTimeout(() => {
      drop();
      stop();
    }, IDLE);
    return picture;
  } catch (error) {
    // It may be the file or the decoder, whose memory is not to be trusted after that
    drop();
    void stopped(mine);
    throw error;
  }
}

async function after(before: Promise<unknown> | undefined, bytes: Bytes): Promise<Blob> {
  try {
    await before;
  } catch {
    // Who asked for that one heard of it
  }
  return next(bytes);
}

/** The bytes are used up. */
export function convert(bytes: Bytes): Promise<Blob> {
  const mine = after(last, bytes);
  last = mine;
  return mine;
}
