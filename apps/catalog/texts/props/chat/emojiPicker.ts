/** The descriptions of the props in emojiPicker of chat. */
export default {
  'Called with the emoji that was chosen, in the skin tone that is set.': {
    ja: '選ばれた絵文字で呼ばれます。設定されている肌の色が付いています。',
    zh: '用选中的表情符号调用，带有当前设置的肤色。',
  },
  'The name of the picker for screen readers. `Emoji` in the language of the app without it.': {
    ja: 'ピッカーの名前。読み上げソフト用です。無ければアプリの言語での `Emoji` になります。',
    zh: '选择器的名称，供屏幕阅读器使用。没有时为应用语言中的 `Emoji`。',
  },
  'The language of the names and of the search: Japanese, Chinese, or English for any other.': {
    ja: '名前と検索の言語。日本語と中国語のほかは英語になります。',
    zh: '名称和搜索的语言：日语、中文，其他语言为英语。',
  },
  'The skin tone: 0 as the emoji are, 1 (light) to 5 (dark). With it, change it in `onToneChange`.':
    {
      ja: '肌の色。0 は絵文字そのまま、1（薄い）から 5（濃い）まで。渡すときは `onToneChange` で変えます。',
      zh: '肤色：0 为表情符号原样，1（浅）到 5（深）。传入时在 `onToneChange` 中更改。',
    },
  'The emoji used lately, the newest first. With it, keep the list that `onRecentChange` gives.': {
    ja: '最近使った絵文字。新しいものが先です。渡すときは `onRecentChange` に来る一覧を持っておきます。',
    zh: '最近使用的表情符号，最新的在前。传入时保存 `onRecentChange` 给出的列表。',
  },
  'Called after a choice with the new list, to keep it: in the browser, on a server.': {
    ja: '選んだあとに新しい一覧で呼ばれます。ブラウザーやサーバーに保存するために使います。',
    zh: '选择之后用新的列表调用，用于把它保存在浏览器或服务器上。',
  },
  "Puts the focus in the search field when the picker shows: in a popup of the app's own.": {
    ja: 'ピッカーが表示されたときに検索欄へフォーカスを置きます。アプリが自分で作るポップアップで使います。',
    zh: '选择器显示时把焦点放到搜索框，用在应用自己的弹出层里。',
  },
  'Another skin tone was chosen.': { ja: '別の肌の色が選ばれました。', zh: '选择了另一种肤色。' },
  'The emoji used lately at first, where the app does not keep the list.': {
    ja: '最近使った絵文字のはじめの一覧。アプリが覚えないときに使います。',
    zh: '最近使用的表情的初始列表，用于应用不保存列表时。',
  },
};
