/** Decodes beside the page, which can be scrolled and pressed meanwhile. ./convert.ts starts it. */
import { toPicture } from './toPicture';

export type Ask = { id: number; bytes: Uint8Array<ArrayBuffer> };
export type Answer = 'ready' | { id: number; picture: Blob } | { id: number; error: string };

const answer = (what: Answer): void => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker has only its page to tell
  globalThis.postMessage(what);
};

async function decode({ id, bytes }: Ask): Promise<void> {
  try {
    answer({ id, picture: await toPicture(bytes) });
  } catch (error) {
    answer({ id, error: String(error) });
  }
}

globalThis.addEventListener('message', ({ data }: MessageEvent<Ask>) => {
  void decode(data);
});
answer('ready');
