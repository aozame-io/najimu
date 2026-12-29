/** 動画の画面。上にアプリか札、下に字幕の帯を置いた 1 枚のページで、アプリは iframe で中に入れる。 */
import type { FrameLocator, Page } from '@playwright/test';

export const SIZE = { width: 1280, height: 720 };
/** 字幕の帯の高さ（ピクセル）。アプリはその上に置くので、字幕が画面を隠さない */
const BAND = 92;

/** ロゴ（すきまの n） */
const LOGO =
  '<svg viewBox="0 0 64 64"><path fill="currentColor" d="M4 16A12 12 0 0 1 16 4H34A26 26 0 0 1 60 30V54A6 6 0 0 1 54 60H46A6 6 0 0 1 40 54V34A8 8 0 0 0 24 34V54A6 6 0 0 1 18 60H10A6 6 0 0 1 4 54Z"/></svg>';

/** ならべて見せるアプリ。ここの分は、上の「見た目を変える」の帯を隠す */
const TILES = ['cafe/', 'monitor/', 'trip/', 'radio/', 'quiz/', 'library/ja/paper-light.html'];

/** アプリの上の「見た目を変える」の帯。図書館だけは、サーバーで描いた別の要素 */
const BAR = ':is(#bar, .sample-bar)';

const FRAMEWORKS = [
  { name: 'React', path: 'react' },
  { name: 'Preact', path: 'preact' },
  { name: 'Hono', path: 'hono' },
];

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
  code { font: 500 25px/1.6 "Najimu Mono", "DejaVu Sans Mono", ui-monospace, monospace; }
  #code mark { padding: 3px 5px; border-radius: 6px; background: #1f1f1c; color: #fff; }
  #end { display: grid; place-content: center; justify-items: center; gap: 26px; }
  #end svg { width: 92px; }
  #end code { padding: 16px 34px; border-radius: 12px; background: #1f1f1c; color: #fff; font-size: 31px; }
  #end span { color: #4e4d49; }
  [data-still] #demo-pointer { display: none; }
`;

/** `/` で配るページ。中のアプリは、始まるときに全部読み込んでおく */
export const screenPage = (): string => `<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>Najimu</title><link rel="stylesheet" href="/fonts/ja.css"><style>${STYLE}</style></head>
<body data-still>
<div id="stage">
  <iframe class="scene" id="watch" src="${app('watch/')}"></iframe>
  <iframe class="scene" id="cafe" src="${app('cafe/')}"></iframe>
  <div class="scene" id="tiles">${TILES.map((path) => `<div><iframe src="${app(path)}"></iframe></div>`).join('')}</div>
  <div class="scene" id="code">${FRAMEWORKS.map(
    ({ name, path }) =>
      `<div>${name}<code>import { Button } from '@najimu/ui/<mark>${path}</mark>';</code></div>`,
  ).join('')}</div>
  <div class="scene" id="end">${LOGO}<code>bun add @najimu/ui</code><span>aozame-io.github.io/najimu</span></div>
</div>
<div id="caption"></div>
<div id="title">${LOGO}<small>Web の画面を作る部品のセット</small>Najimu のご紹介</div>
</body></html>`;

/** 画面に出すもの。アプリ 2 つと、札 3 枚 */
export type Scene = 'watch' | 'cafe' | 'tiles' | 'code' | 'end';

/** 中のアプリが描き終わるのを待ち、動画に要らない上の帯を隠す */
export async function prepareScreen(page: Page): Promise<void> {
  await Promise.all(
    page
      .frames()
      .slice(1)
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
