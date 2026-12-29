/** 動画の画面。上にアプリか札、下に字幕の帯を置いた 1 枚のページで、アプリは iframe で中に入れる。 */
import type { FrameLocator, Page } from '@playwright/test';

import { SIZES } from '../../site/homeTexts';
import { LOGO_PATH } from '../../site/logo';
import { BASE } from '../../site/meta';

export const SIZE = { width: 1280, height: 720 };
/** 字幕の帯の高さ（ピクセル）。アプリはその上に置くので、字幕が画面を隠さない */
const BAND = 92;

const LOGO = `<svg viewBox="0 0 64 64"><path fill="currentColor" d="${LOGO_PATH}"/></svg>`;

/** 静止画に重ねる、再生の印 */
const PLAY =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 104"><circle cx="52" cy="52" r="52" fill="white"/><path d="M42 32v40l33-20z" fill="#1f1f1c" stroke="#1f1f1c" stroke-width="5" stroke-linejoin="round"/></svg>';

/** ならべて見せるアプリ。ここの分は、上の「見た目を変える」の帯を隠す */
const TILES = ['cafe/', 'monitor/', 'trip/', 'radio/', 'quiz/', 'library/ja/paper-light.html'];

/** アプリの上の「見た目を変える」の帯。図書館だけは、サーバーで描いた別の要素 */
const BAR = ':is(#bar, .sample-bar)';

const FRAMEWORKS = [
  { name: 'React', path: 'react' },
  { name: 'Preact', path: 'preact' },
  { name: 'Hono', path: 'hono' },
];

/** 軽さの札。ガイドのトップの表（#sizes）と同じ数字を使う */
const [NAJIMU] = SIZES;
if (NAJIMU?.name !== 'Najimu') throw new Error('site/sizes.json の 1 行目が Najimu でない');
export const BUTTON = Math.round(NAJIMU.button);
export const KINDS = Math.round(NAJIMU.kinds);
const CARDS = [
  { what: 'ボタンだけ', size: `約 ${String(BUTTON)} KB` },
  { what: '部品 12 種類', size: `約 ${String(KINDS)} KB` },
];
const CARDS_NOTE = `アプリに増える JS と CSS を gzip した大きさ。${NAJIMU.version} を Vite でビルドして計測。React 本体は含まない`;

const app = (path: string): string => `/apps/${path}${path.endsWith('/') ? '?lang=ja' : ''}`;

const STYLE = `
  * { box-sizing: border-box; }
  html { background: #1f1f1c; }
  body {
    margin: 0; overflow: hidden; color: #1f1f1c;
    font: 500 24px/1.5 "Najimu Sans", "Noto Sans JP Variable", system-ui, sans-serif;
  }
  #stage { position: fixed; inset: 0 0 ${String(BAND)}px; background: #f7f7f5; }
  .scene { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity .45s; }
  .scene[data-shown] { opacity: 1; pointer-events: auto; }
  iframe { border: 0; background: #fff; }
  iframe.scene { width: 100%; height: 100%; }
  /* 見えないマウスの下の行が、選ばれた色になるのを止める */
  #parts { pointer-events: none !important; }
  #caption {
    position: fixed; inset: auto 0 0; height: ${String(BAND)}px; display: grid; place-items: center; padding: 0 90px;
    background: #1f1f1c; color: #fff; font-size: 27px; font-weight: 700; line-height: 1.35;
    text-align: center; text-wrap: balance; word-break: auto-phrase;
  }
  #title {
    position: fixed; inset: 0; z-index: 2; display: grid; place-content: center; justify-items: center;
    background: #1f1f1c; color: #fff; font-size: 60px; font-weight: 700; line-height: 1.3; transition: opacity .45s;
  }
  #title svg { width: 84px; margin-bottom: 26px; }
  #title small { font-size: 27px; font-weight: 400; opacity: .75; }
  #tiles { display: grid; grid-template: repeat(2, 276px) / repeat(3, 390px); gap: 20px; place-content: center; }
  #tiles div {
    overflow: hidden; border-radius: 10px; box-shadow: 0 0 0 1px #0002, 0 6px 20px #0002;
    opacity: 0; transform: translateY(14px); transition: opacity .5s, transform .5s;
  }
  #tiles iframe { width: 780px; height: 552px; transform: scale(.5); transform-origin: 0 0; }
  #tiles[data-shown] div { opacity: 1; transform: none; }
  ${TILES.map((_, i) => `#tiles div:nth-child(${String(i + 1)}) { transition-delay: ${String(i * 0.12)}s; }`).join('\n')}
  #code { display: grid; align-content: center; gap: 20px; padding: 0 130px; }
  #code div {
    display: grid; grid-template-columns: 170px 1fr; align-items: center; padding: 24px 32px; background: #fff;
    border: 1px solid #dfdedb; border-radius: 12px; font-size: 27px; font-weight: 700;
  }
  code { font: 500 25px/1.6 "Najimu Mono", ui-monospace, monospace; }
  #code mark { padding: 3px 5px; border-radius: 6px; background: #1f1f1c; color: #fff; }
  #size { display: grid; grid-template-columns: 420px 420px; gap: 28px; place-content: center; text-align: center; }
  #size div { padding: 34px 20px 40px; background: #fff; border: 1px solid #dfdedb; border-radius: 12px; font-size: 27px; }
  #size b { display: block; font-size: 68px; line-height: 1.3; }
  #size small { grid-column: 1 / -1; color: #4e4d49; font-size: 20px; text-wrap: balance; word-break: auto-phrase; }
  #end { display: grid; place-content: center; justify-items: center; gap: 26px; }
  #end svg { width: 92px; }
  #end code { padding: 16px 34px; border-radius: 12px; background: #1f1f1c; color: #fff; font-size: 31px; }
  #end span { color: #4e4d49; }
  [data-still] #film-pointer { display: none; }
`;

/** `/` で配るページ。中のアプリは、始まるときに全部読み込んでおく */
export const screenPage = (): string => `<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>Najimu</title><style>${STYLE}</style></head>
<body data-still>
<div id="stage">
  <iframe class="scene" id="watch" src="${app('watch/')}"></iframe>
  <iframe class="scene" id="parts" src="${BASE}ja/components/"></iframe>
  <iframe class="scene" id="cafe" src="${app('cafe/')}"></iframe>
  <div class="scene" id="tiles">${TILES.map((path) => `<div><iframe src="${app(path)}"></iframe></div>`).join('')}</div>
  <div class="scene" id="code">${FRAMEWORKS.map(
    ({ name, path }) =>
      `<div>${name}<code>import { Button } from '@najimu/ui/<mark>${path}</mark>';</code></div>`,
  ).join('')}</div>
  <div class="scene" id="size">${CARDS.map(({ what, size }) => `<div>${what}<b>${size}</b></div>`).join('')}<small>${CARDS_NOTE}</small></div>
  <div class="scene" id="end">${LOGO}<code>bun add @najimu/ui</code><span>aozame-io.github.io/najimu</span></div>
</div>
<div id="caption"></div>
<div id="title">${LOGO}<small>軽量 UI ライブラリ</small>Najimu のご紹介</div>
</body></html>`;

/** 画面に出すもの。アプリ 2 つ、ガイドの部品の一覧、札 4 枚 */
export type Scene = 'watch' | 'parts' | 'cafe' | 'tiles' | 'code' | 'size' | 'end';

/** 中のアプリが描き終わるのを待ち、動画に要らない上の帯を隠す */
export async function prepareScreen(page: Page): Promise<void> {
  await Promise.all(
    page
      .mainFrame()
      // ガイドの見本の中にも iframe がある。スクリプトの動かないものは待てないので、直に置いたものだけ
      .childFrames()
      .map(async (frame) => {
        await frame.getByRole('heading', { level: 1 }).waitFor();
        await frame.evaluate(() => document.fonts.ready.then(() => undefined));
        const element = await frame.frameElement();
        const id = await element.getAttribute('id');
        if (id !== 'cafe') await frame.addStyleTag({ content: `${BAR} { display: none; }` });
      }),
  );
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** 字幕の帯に出す */
export const writeCaption = (page: Page, words: string): Promise<void> =>
  page.locator('#caption').evaluate((caption, shown) => {
    caption.textContent = shown;
  }, words);

/** 再生する前に見せる静止画。題に再生の印を重ねる */
export async function drawPoster(page: Page): Promise<Buffer> {
  const mark = await page.addStyleTag({
    content: `#title::after {
      content: ""; position: absolute; inset: 512px auto auto 588px; width: 104px; height: 104px;
      background: url('data:image/svg+xml,${encodeURIComponent(PLAY)}');
    }`,
  });
  const picture = await page.screenshot();
  await mark.evaluate((el: HTMLStyleElement) => {
    el.remove();
  });
  return picture;
}

/** 画面を入れ替える。マウスの矢印は、アプリのときだけ見せる */
export async function showScene(page: Page, scene: Scene): Promise<void> {
  await page.evaluate((id) => {
    document.querySelector('#title')?.setAttribute('style', 'opacity: 0; pointer-events: none');
    document.querySelectorAll('.scene').forEach((el) => {
      el.toggleAttribute('data-shown', el.id === id);
    });
    document.body.toggleAttribute('data-still', !['watch', 'cafe'].includes(id));
  }, scene);
}

export const appIn = (page: Page, scene: 'watch' | 'cafe'): FrameLocator =>
  page.locator(`#${scene}`).contentFrame();

/** 部品の一覧を、目で追える速さで下へ送り始める。送り終わるのは待たない */
export async function scrollParts(page: Page, seconds: number): Promise<void> {
  await page
    .locator('#parts')
    .contentFrame()
    .locator('html')
    .evaluate((html, length) => {
      const began = performance.now();
      // 絵の並びの終わりまで。その下は、部品の名前の一覧
      const end = html.querySelector('#do-something')?.getBoundingClientRect().top;
      if (end === undefined) throw new Error('部品の一覧の終わりが見つからない');
      const to = html.scrollTop + end - html.clientHeight;
      const step = (now: number): void => {
        const passed = Math.min(1, (now - began) / (length * 1000));
        // 出だしと止まり際をゆっくりにする
        html.scrollTop = (to * (1 - Math.cos(passed * Math.PI))) / 2;
        if (passed < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, seconds);
}
