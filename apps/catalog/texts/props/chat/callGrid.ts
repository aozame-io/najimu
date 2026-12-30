/** The descriptions of the props in callGrid of chat. */
export default {
  'Who takes part, the most important first. The person at the screen has `mine`.': {
    ja: '参加者。大事な人から順に並べます。画面の前の本人には `mine` を付けます。',
    zh: '参加的人，最重要的在前。屏幕前的本人加上 `mine`。',
  },
  'What they are, for screen readers: `People in the call`.': {
    ja: '何が並んでいるか。読み上げソフト用です。例: `People in the call`',
    zh: '这些是什么，供屏幕阅读器使用：`People in the call`。',
  },
  'The id of the one that is shown large, `null` for nobody. Left out, the grid keeps it itself: a screen that is shared is large until the person chooses something else.':
    {
      ja: '大きく見せる 1 人の id。だれも大きくしないなら `null`。省くと部品が自分で覚えます。共有された画面は、使う人がほかを選ぶまで大きく出ます。',
      zh: '放大显示的人的 id，`null` 表示没有。省略时由组件自己记住：共享的屏幕会放大，直到用户选择别的。',
    },
  'The most tiles at once, 9 if left out. The others are behind a button, and are still heard.': {
    ja: '一度に並べる数の上限。省くと 9。残りの人はボタンで見られ、声はそのまま聞こえます。',
    zh: '同时显示的最多数量，省略时为 9。其他人要按按钮才能看到，但声音仍能听到。',
  },
  'The speaker the voices come out of: an id of `useCallDevices`.': {
    ja: '声を出すスピーカー。`useCallDevices` の id です。',
    zh: '播放声音的扬声器：`useCallDevices` 中的 id。',
  },
  'Somebody was made large, or small again. Called with their id, or `null` for nobody.': {
    ja: 'だれかを大きくしたか、元に戻しました。その人の id か、だれもいなければ `null` を渡します。',
    zh: '放大了某个人，或恢复了原样。传入那个人的 id，没有人时传入 `null`。',
  },
};
