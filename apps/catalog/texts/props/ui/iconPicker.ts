/** The descriptions of the props in iconPicker of ui. */
export default {
  'The icon that is chosen, with its style and its color. `null` for none yet. With it, change it in `onChange`.':
    {
      ja: '選ばれているアイコン。スタイルと色も入ります。まだ無ければ `null` です。渡すときは `onChange` で変えます。',
      zh: '选中的图标，包括样式和颜色。尚未选择时为 `null`。传入时在 `onChange` 中更改。',
    },
  'Called with the icon that was pressed, and when the style or the color of the chosen icon changes.':
    {
      ja: '押されたアイコンで呼ばれます。選んだアイコンのスタイルか色が変わったときにも呼ばれます。',
      zh: '用按下的图标调用。所选图标的样式或颜色改变时也会调用。',
    },
  "Called only when an icon is pressed, after `onChange`: to close a popup of the app's own.": {
    ja: 'アイコンが押されたときだけ、`onChange` のあとに呼ばれます。アプリが自分で作るポップアップを閉じるために使います。',
    zh: '仅在按下图标时调用，在 `onChange` 之后。用于关闭应用自己的弹出层。',
  },
  'The name of the picker for screen readers. `Icon` in the language of the app without it.': {
    ja: 'ピッカーの名前。読み上げソフト用です。無ければアプリの言語での `Icon` になります。',
    zh: '选择器的名称，供屏幕阅读器使用。没有时为应用语言中的 `Icon`。',
  },
  "Only these icons, by their names in `@najimu/icons`: `['StarIcon', 'HeartIcon']`.": {
    ja: "選べるアイコンをこれだけにします。`@najimu/icons` での名前で書きます。例: `['StarIcon', 'HeartIcon']`。",
    zh: "只提供这些图标，用 `@najimu/icons` 中的名称书写：`['StarIcon', 'HeartIcon']`。",
  },
  'The styles to choose from. With only one, every icon has it and there is no choice.': {
    ja: '選べるスタイル。1 つだけにすると、どのアイコンもそのスタイルになり、選ぶ欄は出ません。',
    zh: '可选的样式。只有一种时，所有图标都使用它，不显示选择栏。',
  },
  'The colors to choose from beside that of the text, in place of the seven that come along.': {
    ja: '文字の色のほかに選べる色。はじめから入っている 7 色の代わりになります。',
    zh: '除文字颜色以外可选的颜色，代替自带的七种。',
  },
  'Takes away the button for any other color. With `colors={[]}`, icons have the color of the text.':
    {
      ja: 'ほかの色を作るボタンを外します。`colors={[]}` と一緒に渡すと、アイコンは文字の色になります。',
      zh: '去掉选择其他颜色的按钮。与 `colors={[]}` 一起使用时，图标为文字的颜色。',
    },
};
