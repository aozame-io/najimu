/** Writes this package as it goes to npm: `bun packages/chat/pack.ts <folder>`. */
import type { Library } from '../../scripts/library/library';
import { packLibrary, packTo } from '../../scripts/library/pack';
import own from './package.json' with { type: 'json' };

export const chat: Library = {
  dir: import.meta.dir,
  own,
  data: { 'emoji/emojiData': 'emoji' },
};

export const packChat = (outdir: string): Promise<void> => packLibrary(chat, outdir);

if (import.meta.main) await packTo(packChat);
