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
  'What the step is about, in a few words.': {
    ja: '何のステップかを短く書いたもの。',
    zh: '用几个字说明这一步的内容。',
  },
  'Whether the guide shows.': { ja: 'ガイドを出すか。', zh: '是否显示引导。' },
  'The person went to another step. Called with its number, from 0.': {
    ja: '利用者が別のステップへ移りました。0 から数えた番号を渡します。',
    zh: '用户切换到了另一步。传入从 0 开始的序号。',
  },
  "What to do here, and why. To read, not to press: with React, an `onClick` in it is not heard while the card is in a modal dialog that is outside the app's root (`createPortal`).":
    {
      ja: 'ここですることと、その理由。読むための物で、押す物は入れません。React では、アプリの根元の外にあるモーダルの中（`createPortal`）にカードがある間、`onClick` が届きません。',
      zh: '在这里做什么以及原因。供阅读，而非点击：在 React 中，当卡片位于应用根节点之外的模态对话框（`createPortal`）里时，其中的 `onClick` 不会触发。',
    },
  'What it is about: a CSS selector, or a function that finds the element. Without it the card is in the middle of the window, for a welcome or a goodbye.':
    {
      ja: '何についての説明か。CSS セレクターか、要素を探す関数。省くとカードはウィンドウの真ん中に出ます。始めと終わりの挨拶向けです。',
      zh: '所说明的对象：CSS 选择器，或查找元素的函数。省略时卡片位于窗口中央，用于欢迎或结束语。',
    },
  'The side of it that the card is on, if there is room: `below`.': {
    ja: '場所があれば、対象のどちら側にカードを出すか。省くと `below` です。',
    zh: '空间足够时卡片位于对象的哪一侧：`below`。',
  },
  'What the person does before the guide goes on. `press`: they press it themselves, and that takes them on. `fill`: they fill it in, and `Next` says what is missing. Without it they only read.':
    {
      ja: '先へ進む前にすること。`press` は対象を自分で押すと進みます。`fill` は入力してもらい、足りないと `Next` が知らせます。省くと読むだけです。',
      zh: '继续之前用户要做的事。`press`：用户自己按下对象后继续。`fill`：用户填写，未填时 `Next` 会提示缺少什么。省略时只需阅读。',
    },
};
