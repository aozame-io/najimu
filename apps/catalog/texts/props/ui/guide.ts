/** The descriptions of the props in guide of ui. */
export default {
  'One after the other. All but `text` with markup and `target` functions can be kept as JSON.': {
    ja: '案内する手順。並べた順に進みます。マークアップの入った `text` と関数の `target` を使わなければ、JSON で書けます。',
    zh: '依次显示的步骤。只要不使用带标记的 `text` 和函数形式的 `target`，就可以保存为 JSON。',
  },
  'It is over: `done` after the last step, `closed` when the person had enough. With the step they were at.':
    {
      ja: 'ガイドが終わったときに呼ばれます。最後の手順まで進めば `done`、途中で閉じれば `closed` と、そのときの手順の番号が渡ります。',
      zh: '引导结束时调用：走完最后一步为 `done`，用户中途关闭为 `closed`，并附上当时的步骤。',
    },
  'The step to show, from 0, for an app that keeps it, such as over a new page. Else the guide keeps it.':
    {
      ja: '表示する手順の番号（0 から）。ページを読み込み直しても続けるときなど、アプリが覚えておく場合に渡します。省くとガイドが覚えます。',
      zh: '要显示的步骤，从 0 开始。供自行保存步骤的应用使用，例如跨越新加载的页面。省略时由引导自己保存。',
    },
  'What a step is about is not on the screen: the page has changed, and the guide has not.': {
    ja: '手順の指す場所が画面に無いときに呼ばれます。画面が変わったのに、ガイドが古いままになっています。',
    zh: '步骤所说明的位置不在屏幕上时调用：页面变了，而引导没有更新。',
  },
  'Whether all but what the step is about gets darker. It can be used all the same.': {
    ja: '説明している場所の外を暗くするか。暗くなった所も、そのまま使えます。',
    zh: '是否让所说明位置以外的部分变暗。变暗的部分照常可用。',
  },
};
