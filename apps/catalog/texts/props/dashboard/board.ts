/** The descriptions of the props in board of dashboard. */
export default {
  'The name of the handle: `(title) => "Move " + title`.': {
    ja: '持ち手の名前。例: `(title) => "Move " + title`',
    zh: '手柄的名称：`(title) => "Move " + title`。',
  },
  'What is on it, for screen readers.': {
    ja: '何が載っているか。スクリーンリーダーが読みます。',
    zh: '上面放的是什么，供屏幕阅读器朗读。',
  },
  'From the first step to the last.': {
    ja: '最初の段階から最後の段階までの列。',
    zh: '从第一步到最后一步的各列。',
  },
  'The cards of all columns. Those of one column are in their order.': {
    ja: '全部の列のカード。同じ列のカードはこの順に並びます。',
    zh: '所有列的卡片。同一列的卡片按此顺序排列。',
  },
  'Called with all cards, the moved one in its new column and place, and with where that is.': {
    ja: '動かしたカードを新しい列と場所に置いた全部のカードと、その場所が渡されます。',
    zh: '调用时传入全部卡片（被移动的那张已在新的列和位置），以及这个位置。',
  },
  'The buttons that take a card to another column: `(column) => "Move to " + column`.': {
    ja: 'カードを別の列へ動かすボタンの名前。例: `(column) => "Move to " + column`',
    zh: '把卡片移到另一列的按钮的名称：`(column) => "Move to " + column`。',
  },
  'Said after a move: `(title, column, place, count) => title + ", " + column + ", " + place + " of " + count`.':
    {
      ja: '動かしたあとに読み上げる言葉。例: `(title, column, place, count) => title + ", " + column + ", " + place + " of " + count`',
      zh: '移动后朗读的文字：`(title, column, place, count) => title + ", " + column + ", " + place + " of " + count`。',
    },
  'What shows of a card. Else its title.': {
    ja: 'カードに見せるもの。なければタイトルです。',
    zh: '卡片上显示的内容。没有时显示标题。',
  },
  'At the end of the line of its title: a `Menu`, or a button to add a card.': {
    ja: '列の題名の行の端に置くもの。`Menu` や、カードを足すボタンなどです。',
    zh: '放在列标题行末尾的内容：`Menu`，或添加卡片的按钮。',
  },
  'Below the cards of a column: a button that adds one, or how many more there are.': {
    ja: '列のカードの下に置くもの。カードを足すボタンや、残りの件数などです。',
    zh: '放在一列卡片下方的内容：添加卡片的按钮，或剩余的数量。',
  },
  'Tells the columns apart.': { ja: '列を見分けるもの。', zh: '用来区分各列。' },
  'The words at the top of the column.': { ja: '列の頭に出る言葉。', zh: '列顶部的文字。' },
};
