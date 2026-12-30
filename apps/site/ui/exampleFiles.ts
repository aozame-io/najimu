/**
 * 動く見本が開くファイル。見本のコードには、読む人のアプリと同じ `/files/report.pdf` のような住所を書くので、
 * サイトの見本（examples.ts）と見本の検査（scripts/docs/docsSnippets.ts）が、同じ住所に同じものを置く。
 * 中身は、カタログと試験のために作ったもの（tests/samples、apps/catalog/stories）。
 */
import { join, resolve } from 'node:path';

import { sampleCover, sampleSound } from '../../catalog/stories/shared/sampleSound';
import {
  SAMPLE_CAPTIONS,
  SAMPLE_MP4,
  SAMPLE_WEBM,
} from '../../catalog/stories/shared/sampleVideo';
import { DOCUMENT, WORKBOOK } from '../../../tests/samples/office/files';
import { windmill } from '../../../tests/samples/sampleModel';
import { REPORT, samplePdf } from '../../../tests/samples/samplePdf';
import { DARK_TOWN, TOWN } from '../../../tests/samples/sampleTown';

const ROOT = resolve(import.meta.dir, '../../..');

/** `data:` と `blob:` の住所の中身 */
const bytesOf = async (address: string): Promise<ArrayBuffer> => {
  const answer = await fetch(address);
  return answer.arrayBuffer();
};

/** 住所 → 中身 */
const FILES: Readonly<Record<string, () => Promise<ArrayBuffer> | Bun.BlobOrStringOrBuffer>> = {
  '/files/report.pdf': () => samplePdf(REPORT),
  '/files/sales.xlsx': () => WORKBOOK,
  '/files/report.docx': () => DOCUMENT,
  '/models/windmill.glb': () => windmill(),
  '/fonts/our-font.woff': () =>
    Bun.file(join(ROOT, 'tests/samples/fonts/geist.woff')).arrayBuffer(),
  '/map/town.json': () => JSON.stringify(TOWN.style),
  '/map/town-dark.json': () => JSON.stringify(DARK_TOWN.style),
  '/maplibre/maplibre-gl-worker.mjs': () =>
    Bun.file(join(ROOT, 'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs')).arrayBuffer(),
  '/video/square.webm': () => bytesOf(SAMPLE_WEBM),
  '/video/square.mp4': () => bytesOf(SAMPLE_MP4),
  '/video/square.en.vtt': () => bytesOf(SAMPLE_CAPTIONS),
  '/sound/1.wav': () => bytesOf(sampleSound(0)),
  '/sound/2.wav': () => bytesOf(sampleSound(1)),
  '/covers/1.svg': () => bytesOf(sampleCover(0)),
  '/covers/2.svg': () => bytesOf(sampleCover(1)),
};

export async function writeExampleFiles(folder: string): Promise<void> {
  await Promise.all(
    Object.entries(FILES).map(async ([path, read]) => Bun.write(join(folder, path), await read())),
  );
}

/** サイトは `/najimu/` の下にあり、`/files/…` では届かない。見本のページから見た住所にする */
export const withFilesBeside = (code: string): string =>
  Object.keys(FILES).reduce(
    (text, path) =>
      text.replaceAll(`'${path}'`, `'.${path}'`).replaceAll(`"${path}"`, `".${path}"`),
    code,
  );
