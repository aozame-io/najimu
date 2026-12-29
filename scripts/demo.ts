/**
 * Najimu の説明動画（字幕と読み上げつきの MP4）を撮る（`mise run demo:record`）。作りは Soroe のデモにならった。
 *
 * サンプルアプリ（samples/）とガイドを今の部品で組み立て、見えない Chrome で操作しながら撮る。台本は demo/intro.ts。
 * 部品や見た目を変えたら、もう一度回せば今の画面で撮り直せる。ffmpeg が要る。
 *
 * 使い方: bun scripts/demo.ts [--voice mio|yamato] [出すファイル（既定は demo-videos/ja/about.mp4）]
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { currentChannel, buildDocs } from '@najimu/docs';
import { chromium } from '@playwright/test';

import { buildSamples } from '../samples/build';
import config from '../site/docs.config';
import { previews } from '../site/guide/previews';
import { writeJapaneseFont } from '../site/japaneseFont';
import { BASE } from '../site/meta';
import { startFilm } from './demo/film';
import { drawPointer } from './demo/hand';
import { intro, OPENING } from './demo/intro';
import { prepareScreen, screenPage, SIZE } from './demo/screen';
import { createStage } from './demo/stage';
import { isVoice, loadVoice } from './demo/voice';
import { packAll } from './packAll';

const root = resolve(import.meta.dir, '..');
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: { voice: { type: 'string', default: 'mio' } },
});
const { voice } = values;
if (!isVoice(voice)) throw new Error('--voice は mio | yamato');
const file = resolve(positionals[0] ?? join(root, 'demo-videos/ja/about.mp4'));

// react が見つかるように、リポジトリの中に置く
const out = join(root, 'site/.build/cache/demo');
const site = join(out, 'site');
const guide = join(out, 'guide');
const packed = join(out, 'packed');

/** 公開するサイト（scripts/site.ts）と同じ順。buildDocs は出す先を作り直すので、書体はそのあとに置く */
async function buildGuide(): Promise<void> {
  await previews();
  await buildDocs({ ...config, out: guide }, { root, channel: currentChannel(config, {}) });
  await writeJapaneseFont(root, guide);
}

const [read] = await Promise.all([
  loadVoice(voice),
  packAll(packed).then(() => buildSamples(join(site, 'apps'), packed)),
  buildGuide(),
  mkdir(dirname(file), { recursive: true }),
]);

const server = Bun.serve({
  port: 0,
  hostname: 'localhost',
  async fetch(request) {
    const asked = normalize(new URL(request.url).pathname);
    if (asked === '/')
      return new Response(screenPage(), { headers: { 'content-type': 'text/html' } });
    // アプリは /apps/ に、ガイドは公開するサイトと同じ BASE に置く。書体はどちらもガイドのものを使う
    const path = asked.startsWith(BASE) ? asked.slice(BASE.length - 1) : asked;
    const found = Bun.file(
      join(
        path.startsWith('/apps/') ? site : guide,
        path.endsWith('/') ? `${path}index.html` : path,
      ),
    );
    return (await found.exists()) ? new Response(found) : new Response(null, { status: 404 });
  },
});
const chrome = process.env['BUN_CHROME_PATH'] ?? '';
const browser = await chromium.launch(
  chrome === '' ? { channel: 'chrome' } : { executablePath: chrome },
);
try {
  const page = await browser.newPage({ viewport: SIZE, locale: 'ja-JP', colorScheme: 'light' });
  await page.addInitScript(drawPointer, 34);
  await page.goto(server.url.href);
  await prepareScreen(page);
  await page.mouse.move(SIZE.width / 2, SIZE.height / 2);
  const film = await startFilm(page);
  const stage = createStage(page, film, read);
  await stage.say(OPENING);
  await intro(stage);
  await stage.quiet();
  await film.save(file);
  console.log(file);
} finally {
  await browser.close();
  await server.stop(true);
}
