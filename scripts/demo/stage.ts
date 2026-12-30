/** 台本（intro.ts）に渡す道具をまとめる。 */
import {
  createHand,
  createNarrator,
  type Hand,
  type Narrator,
  type Recording,
  type Voice,
} from '@aozame/dev-tools/film';
import type { FrameLocator, Page } from '@playwright/test';

import { appIn, scrollParts, showScene, SIZE, writeCaption, type Scene } from './screen';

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
  quiet: Narrator['quiet'];
};

export function createStage(page: Page, play: Recording['play'], voice: Voice): Stage {
  const { say, quiet, beat } = createNarrator({
    page,
    play,
    show: (words) => writeCaption(page, words),
    voice,
  });
  const hand = createHand(page, {
    start: { x: SIZE.width / 2, y: SIZE.height / 2 },
    speed: 0.8,
    beat,
  });
  return {
    say: (text) => say(text),
    quiet,
    click: hand.click,
    pause: hand.pause,
    app: (scene) => appIn(page, scene),
    scroll: (seconds) => scrollParts(page, seconds),
    async show(scene) {
      await quiet();
      await showScene(page, scene);
    },
  };
}
