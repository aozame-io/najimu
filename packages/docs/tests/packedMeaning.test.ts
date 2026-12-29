/** 意味の近いページも出す検索を、npm に出す形で、本物の Chrome で動かす */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { symlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { app, openPreview, read, run, setupApp } from './app';

setupApp();

describe('意味の近いページも出す検索', () => {
  const runtime = 'node_modules/onnxruntime-web';
  let config: string;

  beforeAll(async () => {
    const file = join(app, 'docs.config.ts');
    config = await Bun.file(file).text();
    await Bun.write(
      file,
      config.replace(
        "name: 'Kura',",
        "name: 'Kura', search: { meaning: { exclude: ['install.md'] } },",
      ),
    );
  });
  afterAll(() => Bun.write(join(app, 'docs.config.ts'), config));

  test('onnxruntime-web が無ければ、入れ方を言って止まる', async () => {
    const { exitCode, stderr } = await run('build');
    expect(exitCode).toBe(1);
    expect(stderr.toString()).toContain('bun add --dev onnxruntime-web');
  }, 60_000);

  test('文で聞くと、言葉の結果の上に足す', async () => {
    await Promise.all(
      ['onnxruntime-web', 'onnxruntime-common'].map((name) =>
        symlink(
          dirname(Bun.resolveSync(`${name}/package.json`, import.meta.dir)),
          join(app, 'node_modules', name),
        ),
      ),
    );
    expect(await Bun.file(join(app, runtime, 'package.json')).exists()).toBe(true);
    const { exitCode, stderr } = await run('build');
    expect(stderr.toString()).toBe('');
    expect(exitCode).toBe(0);
    expect(await read('search/licenses.txt')).toContain('Copyright (c) Microsoft Corporation');

    const { look, until, type } = await openPreview('ja/install');
    await type('入れます');
    await until("document.querySelector('dialog[open] [role=option]') !== null");
    // 短くはないが、見出しにある言葉ではない。言葉の結果が先に出て、読み込めたら上に足される
    await type('次のコマンドをどうやって入れますか');
    await until("document.querySelector('dialog[open] [role=group]')?.ariaLabel === '入れる'");
    await until(
      "document.querySelector('dialog[open] [role=group]')?.ariaLabel === '意味の近いページ'",
      600,
    );
    const near = await look(
      "Array.from(document.querySelectorAll('dialog[open] [role=group]')[0].children, (row) => row.textContent).join()",
    );
    expect(near).toContain('書く');
    // exclude のページは出ない
    expect(near).not.toContain('入れる');
    // 短い言葉に戻すと、言葉の結果が上に戻る
    await type('コマンド');
    await until("document.querySelector('dialog[open] [role=group]')?.ariaLabel === '入れる'");
  }, 120_000);

  describe('選んでいる行', () => {
    const QUESTION = '次のコマンドをどうやって入れますか';
    const CHOSEN =
      "document.querySelector('dialog[open] [data-active]')?.closest('[role=group]').ariaLabel";
    const LIST = "document.querySelector('dialog[open] [role=listbox]')";
    /** 答える時を試験が決める。時計も止めて、試験の機械の速さで結果が変わらないようにする */
    const openFake = async (path: string) => {
      const page = await openPreview(path);
      await page.look(`(() => {
        let now = 0;
        const asks = [];
        performance.now = () => now;
        globalThis.Worker = class extends EventTarget {
          postMessage(ask) { if (ask.text !== '') asks.push([this, ask]); }
          terminate() {}
        };
        globalThis.hasAsked = () => asks.length > 0;
        globalThis.wordedOf = () => asks.at(-1)[1].worded.join();
        globalThis.answerAfter = (time) => {
          now += time;
          for (const [worker, { id }] of asks.splice(0)) {
            const data = { type: 'near', id, found: ['ja/writing/'] };
            worker.dispatchEvent(new MessageEvent('message', { data }));
          }
        };
      })()`);
      const ask = async (text: string): Promise<void> => {
        await page.type(text);
        await page.until('hasAsked()');
      };
      const answerAfter = async (time: number): Promise<void> => {
        await page.look(`answerAfter(${String(time)})`);
        await page.until(`${LIST}.querySelector('[role=group]').ariaLabel === '意味の近いページ'`);
      };
      const press = (key: string) =>
        page.look(`void document.querySelector('dialog[open] input').dispatchEvent(
          new KeyboardEvent('keydown', { key: '${key}', bubbles: true, cancelable: true }))`);
      return { ...page, ask, answerAfter, press };
    };

    test('すぐに答えが来れば、いちばん上を選び、一覧は先頭のまま。Enter でそれが開く', async () => {
      const { ask, answerAfter, look, press, until } = await openFake('ja/install');
      await ask(QUESTION);
      expect(await look(CHOSEN)).toBe('入れる');
      // 言葉で見つかったページも、並べる手がかりに渡す
      expect(await look('wordedOf()')).toStartWith('ja/install');
      await answerAfter(300);
      expect(await look(CHOSEN)).toBe('意味の近いページ');
      expect(await look(`${LIST}.scrollTop`)).toBe(0);
      await press('Enter');
      await until("location.pathname === '/kura/ja/writing/'");
    }, 60_000);

    test('少し遅れても、何も触っていなければ、いちばん上に移る。移った直後の Enter では開かない', async () => {
      const { ask, answerAfter, look, press, until } = await openFake('ja/install');
      await ask(QUESTION);
      // 移ってすぐに押したことにする。別々に送ると、試験の機械が遅いときに間が空く
      await look(`(() => {
        const list = ${LIST};
        new MutationObserver((_, self) => {
          if (list.querySelector('[role=group]').ariaLabel !== '意味の近いページ') return;
          self.disconnect();
          setTimeout(() => {
            document.querySelector('dialog[open] input').dispatchEvent(
              new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
            globalThis.hasPressed = true;
          }, 100);
        }).observe(list, { childList: true, subtree: true });
      })()`);
      await answerAfter(1500);
      expect(await look(CHOSEN)).toBe('意味の近いページ');
      await until('globalThis.hasPressed === true');
      await Bun.sleep(600);
      expect(await look('location.pathname')).toBe('/kura/ja/install');
      await press('Enter');
      await until("location.pathname === '/kura/ja/writing/'");
    }, 60_000);

    test('待つ間にマウスを動かしたら、少し遅れた答えでも動かさない', async () => {
      const { ask, answerAfter, look } = await openFake('ja/install');
      await ask(QUESTION);
      await look("void dispatchEvent(new PointerEvent('pointermove', { movementX: 3 }))");
      await answerAfter(1500);
      expect(await look(CHOSEN)).toBe('入れる');
    }, 60_000);

    test('大きく遅れて来たら動かさない。次の文からは、いちばん上を選ぶ', async () => {
      const { ask, answerAfter, look } = await openFake('ja/install');
      await ask(QUESTION);
      await answerAfter(4000);
      expect(await look(CHOSEN)).toBe('入れる');
      await ask(`${QUESTION}ね`);
      expect(await look(CHOSEN)).toBe('意味の近いページ');
      await answerAfter(2000);
      expect(await look(CHOSEN)).toBe('意味の近いページ');
    }, 60_000);

    test('矢印キーで選んだ行は、すぐに来た答えでも動かさない', async () => {
      const { ask, answerAfter, look, press } = await openFake('ja/install');
      await ask(QUESTION);
      await press('ArrowDown');
      const row = "document.querySelector('dialog[open] [data-active]').textContent";
      const before = await look(row);
      await answerAfter(300);
      expect(await look(row)).toBe(before);
      expect(await look(CHOSEN)).not.toBe('意味の近いページ');
    }, 60_000);

    test('答えの前に Enter を押すと、見えている言葉の結果が開く', async () => {
      const { ask, press, until } = await openFake('ja/writing/');
      await ask(QUESTION);
      await press('Enter');
      await until("location.pathname === '/kura/ja/install'");
    }, 60_000);

    test('別の文に替えたら、答えの前の Enter で、前の文のページは開かない', async () => {
      const { ask, answerAfter, look, press, until } = await openFake('ja/writing/');
      await ask('どうやって書くのか、書き方を知りたい');
      await look('answerAfter(300)');
      await ask(QUESTION);
      expect(await look(CHOSEN)).toBe('入れる');
      await answerAfter(300);
      expect(await look(CHOSEN)).toBe('意味の近いページ');
      await ask('コマンドをいれるにはどうしたらいいですか');
      await press('Enter');
      await until("location.pathname === '/kura/ja/install'");
    }, 60_000);
  });
});
