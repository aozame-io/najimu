/**
 * 説明動画の台本。画面はサンプルアプリ（apps/samples/）とガイドの部品の一覧をそのまま使うので、部品や見た目が変わっても撮り直すだけで済む。
 *
 * `say` の `|` は、次の操作をする所。マウスは話している間に動き、`|` まで読んだときに押す。`|` があれば
 * 読み終わりを待たずに先へ進み、無ければ読み終わるまで待つ。
 */
import { BUTTON, KINDS } from './screen';
import type { Stage } from './stage';

/** 題と一緒に読む文 */
export const OPENING =
  'React でも Preact でも Hono でも使える、軽量 UI ライブラリ、Najimu をご紹介します。';

export async function intro({ show, say, app, click, scroll, pause }: Stage): Promise<void> {
  await show('watch');
  await say('Najimu は、ボタンや|入力欄、表、グラフなど、Web の画面を作る部品のセットです。');
  await click(app('watch').getByRole('tab', { name: 'サービス' }));

  await show('parts');
  await scroll(12);
  await say('1 つ目の特長は、部品の多さです。170 種類を超える部品があります。');
  await say('日付やグラフ、チャット、地図、ファイルの表示まで、そろっています。');

  await show('code');
  await say('2 つ目は、React でも Preact でも Hono でも使えることです。');
  await say('同じ JSX の書き方で、見た目も同じです。');

  await show('size');
  await say('3 つ目は、軽さです。使った部品の分だけが、アプリに入ります。');
  await say(
    `ボタンだけなら約 ${String(BUTTON)} キロバイト、12 種類使っても約 ${String(KINDS)} キロバイトです。`,
  );

  await show('cafe');
  const cafe = app('cafe');
  await say(
    '組み合わせると、こんな画面ができます。コーヒーを|選んで、サイズを|決めて、注文に|入れます。',
  );
  await click(cafe.getByRole('button', { name: /ミルクコーヒーを選ぶ/u }));
  const sheet = cafe.getByRole('dialog', { name: 'ミルクコーヒー' });
  await click(sheet.locator('label').filter({ hasText: '大' }));
  await click(sheet.getByRole('button', { name: /注文に入れる/u }));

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

  await show('end');
  await say('使い方や、大きさの比較は、ガイドのサイトをご覧ください。');
  await pause(1200);
}
