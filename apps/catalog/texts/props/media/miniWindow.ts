/** The descriptions of the props in miniWindow of media. */
export default {
  'What is shown now.': { ja: '今出している物。', zh: '当前显示的内容。' },
  'True while it is in the corner, false while it is at its place on the page.': {
    ja: '隅にある間は true、ページの中の自分の場所にある間は false です。',
    zh: '位于角落时为 true，位于页面中自己的位置时为 false。',
  },
  'Puts it in the corner although its place is on the screen, until the person brings it back.': {
    ja: '自分の場所が画面に見えていても、隅に置きます。利用者が戻すまでそのままです。',
    zh: '即使其位置在屏幕上也放到角落，直到用户将其放回。',
  },
  'Shows the content. With the name of what is shown, it only brings the content up to date.': {
    ja: '中身を出します。今出ている物と同じ名前なら、中身を新しくするだけです。',
    zh: '显示内容。名称与当前显示的相同时，只更新内容。',
  },
  'Takes it away.': { ja: '閉じて消します。', zh: '将其移除。' },
  'Which content it is: `talk-42`. A slot with the same name is its place on the page.': {
    ja: 'どの中身か。`talk-42` など。同じ名前の `MiniWindowSlot` が、ページの中での場所になります。',
    zh: '内容的标识：`talk-42`。同名的 slot 就是它在页面上的位置。',
  },
  'What it is called, for screen readers and on the small window: the title of the video.': {
    ja: '小窓とスクリーンリーダーに出す名前。動画の題など。',
    zh: '名称，供屏幕阅读器和小窗使用：视频的标题。',
  },
  'What plays: a video, a player, a call. It is drawn once and stays while the pages change.': {
    ja: '流す物。動画、プレーヤー、通話など。1 回だけ描き、ページが変わっても残ります。',
    zh: '播放的内容：视频、播放器、通话。只绘制一次，页面切换时保留。',
  },
  'The shape of the small window, as `16 / 9`. Left out, it is as tall as the content.': {
    ja: '小窓の形。`16 / 9` など。省くと中身の高さになります。',
    zh: '小窗的宽高比，例如 `16 / 9`。省略时高度随内容而定。',
  },
  'Called by "Back to its place" when its page is not open: go to that page.': {
    ja: '元のページが開いていないときに「元の場所に戻す」で呼びます。そのページへ移ります。',
    zh: '原页面未打开时，由“返回原位置”调用：请前往该页面。',
  },
  'Called when the person closes the small window.': {
    ja: '利用者が小窓を閉じたときに呼びます。',
    zh: '用户关闭小窗时调用。',
  },
};
