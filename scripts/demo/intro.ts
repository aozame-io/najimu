/**
 * 説明動画の台本。画面はサンプルアプリ（samples/）をそのまま使うので、部品や見た目が変わっても撮り直すだけで済む。
 *
 * `say` の `|` は、次の操作をする所。マウスは話している間に動き、`|` まで読んだときに押す。`|` があれば
 * 読み終わりを待たずに先へ進み、無ければ読み終わるまで待つ。
 */
import type { Stage } from './stage';

/** 題と一緒に読む文 */
export const OPENING = 'Web の画面を作る部品のセット、Najimu をご紹介します。';

export async function intro({ show, say, app, click, pause }: Stage): Promise<void> {
  await show('watch');
  await say('Najimu は、ボタンや入力欄、表、グラフなど、Web の画面を作る部品のセットです。');
  await say('80 個を超える部品を|組み合わせて、画面を作れます。');
  await click(app('watch').getByRole('tab', { name: 'サービス' }));

  await show('cafe');
  const cafe = app('cafe');
  await say('たとえば、これはカフェの注文画面です。|選んで|、|サイズを決めて|、|注文に入れます。');
  await click(cafe.getByRole('button', { name: /ミルクコーヒーを選ぶ/u }));
  const sheet = cafe.getByRole('dialog', { name: 'ミルクコーヒー' });
  await click(sheet.locator('label').filter({ hasText: '大' }));
  await click(sheet.getByRole('button', { name: /注文に入れる/u }));
  await say('ボタンも、下から出る画面も、右の注文も、Najimu の部品です。');

  await say('見た目は、|まとめて変えられます。');
  await click(cafe.getByRole('button', { name: '見た目を変える' }));
  const panel = cafe.getByRole('dialog', { name: '見た目を変える' });
  await say('テーマを|選ぶと、色も、角の丸さも、文字の大きさも、いっしょに変わります。');
  await click(panel.getByRole('radio', { name: /^ネオン/u }));
  await pause(600);
  await say('もう 1 つ、|変えてみます。');
  await click(panel.getByRole('radio', { name: /^海/u }));
  await pause(600);
  await say('部品ごとの| CSS は、書き足していません。');
  await click(panel.getByRole('button', { name: '閉じる' }));
  await pause(1200);

  await show('tiles');
  await say('だから、どんなアプリにもなじみます。');
  await say('この 6 つの画面は、どれも Najimu で作りました。');

  await show('code');
  await say('React、Preact、Hono で使えます。部品の書き方も、見た目も同じです。');

  await show('end');
  await say('くわしい使い方は、ガイドのサイトをご覧ください。');
  await pause(1200);
}
