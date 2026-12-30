/**
 * Najimu の説明動画（字幕と読み上げつきの MP4）を撮る（`mise run demo:record`）。作りは Soroe のデモにならった。
 *
 * 撮る道具は @aozame/dev-tools/film。サンプルアプリ（apps/samples/）とガイドを今の部品で組み立て、見えない Chrome で操作しながら撮る。台本は demo/intro.ts。
 * 部品や見た目を変えたら、もう一度回せば今の画面で撮り直せる。ffmpeg が要る。
 *
 * 使い方: bun scripts/demo/demo.ts [--voice mio|yamato] [出すファイル（既定は demo-videos/ja/about.mp4）]
 */
import { mkdir, rm } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { loadVoice, showPointer, startRecording } from '@aozame/dev-tools/film';
import { currentChannel, buildDocs } from '@najimu/docs';
import { chromium, type Page } from '@playwright/test';

import { buildSamples } from '../../apps/samples/build';
import config from '../../apps/site/docs.config';
import { previews } from '../../apps/site/guide/previews';
import { writeJapaneseFont } from '../../apps/site/japaneseFont';
import { BASE } from '../../apps/site/meta';
import { packAll } from '../library/packAll';
import { demoFonts } from './fonts';
import { intro, OPENING } from './intro';
import { appIn, drawPoster, prepareScreen, screenPage, SIZE, writeCaption } from './screen';
import { createStage } from './stage';

const root = resolve(import.meta.dir, '../..');
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: { voice: { type: 'string', default: 'mio' } },
});
const { voice } = values;
if (voice !== 'mio' && voice !== 'yamato') throw new Error('--voice は mio | yamato');
const file = resolve(positionals[0] ?? join(root, 'demo-videos/ja/about.mp4'));

// react が見つかるように、リポジトリの中に置く
const out = join(root, 'apps/site/.build/cache/demo');
const site = join(out, 'site');
const guide = join(out, 'guide');
const packed = join(out, 'packed');

/** そのままだと読み間違える言葉。`'` は声が下がる所 */
const READINGS = [
  ['Najimu', "ナジ'ム"],
  ['React', "リア'クト"],
  ['Preact', "プリア'クト"],
  ['Hono', "ホ'ノ"],
  ['1つ', "ヒト'ツ"],
  // 「開く」「開いて」を「アク」と読む
  ['開い', 'ヒライ'],
] as const;

/** 公開するサイト（scripts/site/site.ts）と同じ順。buildDocs は出す先を作り直すので、書体はそのあとに置く */
async function buildGuide(): Promise<void> {
  await previews();
  await buildDocs({ ...config, out: guide }, { root, channel: currentChannel(config, {}) });
  await writeJapaneseFont(root, guide);
}

const [read, fonts] = await Promise.all([
  loadVoice({ voice, readings: READINGS }),
  demoFonts(),
  packAll(packed).then(() => buildSamples(join(site, 'apps'), packed)),
  buildGuide(),
  mkdir(dirname(file), { recursive: true }),
]);

const nothing = (): Promise<void> => Promise.resolve();

/** 台本を、画面を動かさずに読んで集めた、字幕に出す字 */
async function wordsIn(page: Page): Promise<string> {
  const words = [OPENING];
  await intro({
    show: nothing,
    click: nothing,
    scroll: nothing,
    pause: nothing,
    quiet: nothing,
    app: (scene) => appIn(page, scene),
    say(text) {
      words.push(text.replaceAll('|', ''));
      return nothing();
    },
  });
  return words.join('');
}

/** PNG を、WebP にして書く */
async function writePicture(png: Uint8Array, to: string): Promise<void> {
  await Bun.$`ffmpeg -y -loglevel error -i - -quality 85 ${to} < ${png}`;
}

const server = Bun.serve({
  port: 0,
  hostname: 'localhost',
  async fetch(request) {
    const asked = normalize(new URL(request.url).pathname);
    if (asked === '/')
      return new Response(screenPage(), { headers: { 'content-type': 'text/html' } });
    // アプリは /apps/ に、ガイドは公開するサイトと同じ BASE に置く。書体はどちらも同じものを読ませる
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
  await fonts.into(page);
  await showPointer(page);
  await page.goto(server.url.href);
  await prepareScreen(page);
  // 字幕に出す字も、撮る前にまとめて読ませる。撮りながら確かめると、字幕より声が遅れる
  await writeCaption(page, await wordsIn(page));
  await fonts.check(page);
  await writeCaption(page, '');
  await writePicture(await drawPoster(page), file.replace(/\.mp4$/u, '.webp'));
  await page.mouse.move(SIZE.width / 2, SIZE.height / 2);
  const recording = await startRecording(page);
  const stage = createStage(page, recording.play, read);
  await stage.say(OPENING);
  await intro(stage);
  await stage.quiet();
  await recording.save(file, { crf: 24 });
  // 撮っている間に変わった所（見本アプリの別の見た目など）も見る
  try {
    await fonts.check(page);
  } catch (error) {
    await rm(file, { force: true });
    throw error;
  }
  console.log(file);
} finally {
  await browser.close();
  await server.stop(true);
}
