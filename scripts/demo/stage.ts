/** 台本（intro.ts）に渡す道具をまとめる。 */
import type { FrameLocator, Page } from '@playwright/test';

import type { Film } from './film';
import { createHand, type Hand } from './hand';
import { appIn, scrollParts, showScene, SIZE, type Scene } from './screen';
import { secondsOf } from './sound';
import type { Speech } from './voice';

export type Stage = Pick<Hand, 'click' | 'pause'> & {
  /** 話し終わるのを待って、画面を入れ替える */
  show: (scene: Scene) => Promise<void>;
  /** 字幕を出して読み上げる。`|` の書き方は intro.ts */
  say: (text: string) => Promise<void>;
  /** 出しているアプリの中 */
  app: (scene: 'watch' | 'cafe') => FrameLocator;
  /** 部品の一覧を、話している間に下へ送る */
  scroll: (seconds: number) => Promise<void>;
  /** 話し終わるのを待つ */
  quiet: () => Promise<void>;
};

/** 読み上げが終わってから、次に動くまでの間（ミリ秒） */
const BREATH = 350;
/** 言葉より、これだけ遅れて操作したら知らせる（ミリ秒）。台本の `|` が早すぎる */
const LATE = 300;

export function createStage(page: Page, film: Film, read: (text: string) => Speech): Stage {
  /** いま話している文の、`|` を読む時刻と、読み終わる時刻 */
  let talk: { cues: number[]; ends: number; words: string } = { cues: [], ends: 0, words: '' };
  const quiet = (): Promise<void> => page.waitForTimeout(Math.max(0, talk.ends - Date.now()));
  const hand = createHand(page, { x: SIZE.width / 2, y: SIZE.height / 2 }, 0.8, {
    next: () => talk.cues.shift(),
    done(due) {
      const late = Date.now() - due;
      if (late > LATE) console.warn(`操作が言葉より ${String(late)} ミリ秒遅い: ${talk.words}`);
    },
  });
  return {
    click: hand.click,
    pause: hand.pause,
    quiet,
    app: (scene) => appIn(page, scene),
    scroll: (seconds) => scrollParts(page, seconds),
    async show(scene) {
      await quiet();
      await showScene(page, scene);
    },
    async say(text) {
      await quiet();
      const words = text.replaceAll('|', '');
      const { sound, cues } = read(text);
      await page.locator('#caption').evaluate((caption, shown) => {
        caption.textContent = shown;
      }, words);
      film.play(sound);
      const began = Date.now();
      talk = {
        cues: cues.map((at) => began + at * 1000),
        ends: began + secondsOf(sound) * 1000 + BREATH,
        words,
      };
      if (talk.cues.length === 0) await quiet();
    },
  };
}
