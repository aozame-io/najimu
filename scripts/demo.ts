/**
 * Najimu の説明動画（字幕と読み上げつきの MP4）を撮る（`mise run demo:record`）。作りは Soroe のデモにならった。
 *
 * サンプルアプリ（samples/）とガイドを今の部品で組み立て、見えない Chrome で操作しながら撮る。台本は demo/intro.ts。
 * 部品や見た目を変えたら、もう一度回せば今の画面で撮り直せる。ffmpeg が要る。
 *
 * 使い方: bun scripts/demo.ts [--voice mio|yamato] [出すファイル（既定は demo-videos/ja/about.mp4）]
 */
import { mkdir, rm } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { currentChannel, buildDocs } from '@najimu/docs';
import { chromium, type Page } from '@playwright/test';

import { buildSamples } from '../samples/build';
import config from '../site/docs.config';
import { previews } from '../site/guide/previews';
import { writeJapaneseFont } from '../site/japaneseFont';
import { BASE, FONT_CSS } from '../site/meta';
import { startFilm, writePicture } from './demo/film';
import { checkFonts, demoFonts, loadFonts } from './demo/fonts';
import { drawPointer } from './demo/hand';
import { intro, OPENING } from './demo/intro';
import { appIn, drawPoster, prepareScreen, screenPage, SIZE } from './demo/screen';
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

const [read, fonts] = await Promise.all([
  loadVoice(voice),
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

const server = Bun.serve({
  port: 0,
  hostname: 'localhost',
  async fetch(request) {
    const asked = normalize(new URL(request.url).pathname);
    const page = (html: string): Response =>
      new Response(fonts.into(html), { headers: { 'content-type': 'text/html' } });
    if (asked === '/') return page(screenPage());
    const font = fonts.answer(asked);
    if (font !== undefined) return font;
    // アプリは /apps/ に、ガイドは公開するサイトと同じ BASE に置く。書体はどちらもガイドのものを使う
    const path = asked.startsWith(BASE) ? asked.slice(BASE.length - 1) : asked;
    const found = Bun.file(
      join(
        path.startsWith('/apps/') ? site : guide,
        path.endsWith('/') ? `${path}index.html` : path,
      ),
    );
    if (!(await found.exists())) return new Response(null, { status: 404 });
    if (path.endsWith(FONT_CSS))
      return new Response(fonts.without(await found.text()), {
        headers: { 'content-type': 'text/css' },
      });
    return found.name?.endsWith('.html') === true ? page(await found.text()) : new Response(found);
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
  const words = await wordsIn(page);
  await loadFonts(page, words);
  await checkFonts(page, words);
  await writePicture(await drawPoster(page), file.replace(/\.mp4$/u, '.webp'));
  await page.mouse.move(SIZE.width / 2, SIZE.height / 2);
  const film = await startFilm(page);
  const stage = createStage(page, film, read);
  await stage.say(OPENING);
  await intro(stage);
  await stage.quiet();
  await film.save(file);
  // 撮っている間に変わった所（見本アプリの別の見た目など）も見る
  try {
    await checkFonts(page, '');
  } catch (error) {
    await rm(file, { force: true });
    throw error;
  }
  console.log(file);
} finally {
  await browser.close();
  await server.stop(true);
}
