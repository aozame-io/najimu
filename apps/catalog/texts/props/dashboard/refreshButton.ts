/** The descriptions of the props in refreshButton of dashboard. */
export default {
  'For its place on the page.': {
    ja: 'ページの中での置き方のため。',
    zh: '用于它在页面中的位置。',
  },
  'Fetch the numbers again. Called for a press, and by itself after each `value`.': {
    ja: '数を取り直します。押したときと、`value` の間隔ごとに呼ばれます。',
    zh: '重新获取数字。按下时调用，并按 `value` 的间隔自动调用。',
  },
  'How often it refreshes by itself, as a duration of ISO 8601: `PT30S`. `null` for never. Left out, the control keeps it itself.':
    {
      ja: '自動更新の間隔。`PT30S` のような ISO 8601 の期間で書きます。`null` なら自動では更新しません。省くと部品が自分で持ちます。',
      zh: '自动刷新的间隔，写成 ISO 8601 的时长：`PT30S`。`null` 表示不自动刷新。省略时由组件自己保存。',
    },
  'The numbers are on their way: the button turns, and nothing more is asked for until they are there.':
    {
      ja: '数を取りに行っている間 `true` にします。ボタンが回り、届くまで次の更新はしません。',
      zh: '数字正在获取：按钮旋转，到达之前不会再次请求。',
    },
  'The same at first, where the app does not keep it. Left out, never.': {
    ja: 'アプリが持たないときの、最初の間隔。省くと自動では更新しません。',
    zh: '应用不保存时的初始间隔。省略时不自动刷新。',
  },
  'What there is to choose. Left out, from 10 seconds to 15 minutes.': {
    ja: '選べる間隔。省くと 10 秒から 15 分までです。',
    zh: '可选的间隔。省略时从 10 秒到 15 分钟。',
  },
  'Another interval was chosen: `null` for never.': {
    ja: '別の間隔が選ばれました。`null` なら自動では更新しません。',
    zh: '选择了另一个间隔：`null` 表示从不。',
  },
};
