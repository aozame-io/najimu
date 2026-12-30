/** The descriptions of the props in colorParts of ui. */
export default {
  'The color at first, where the app does not keep it. Left out, black, as in HTML.': {
    ja: '最初の色。アプリが値を持たないときに書きます。省くと HTML と同じで黒。',
    zh: '最初的颜色，用于应用不保存该值时。省略时与 HTML 一样为黑色。',
  },
  'As `#5b5bd6`. With `alpha` also `#5b5bd680`, where the last two digits say how much shows. Left out, the group keeps it itself.':
    {
      ja: '`#5b5bd6` の形。`alpha` があれば `#5b5bd680` の形も使え、最後の 2 桁が濃さです。書かなければ部品が自分で持ちます。',
      zh: '格式为 `#5b5bd6`。有 `alpha` 时也可为 `#5b5bd680`，最后两位表示不透明程度。省略时由组件自己保存。',
    },
  'What the color is for, for screen readers.': {
    ja: '何の色か。読み上げソフト用です。',
    zh: '颜色的用途，供屏幕阅读器使用。',
  },
  'For the digits that screen readers hear: `ar-EG`.': {
    ja: '読み上げソフトが読む数字のため。例: `ar-EG`。',
    zh: '用于屏幕阅读器朗读的数字：`ar-EG`。',
  },
  'The parts, in any order and with any layout between them.': {
    ja: '中に置くパーツ。順番も、間のレイアウトも自由です。',
    zh: '放在里面的部件，顺序和它们之间的布局都可以自由安排。',
  },
  'Lets the color be see-through. Put a `ColorSlider channel="alpha"` in for it.': {
    ja: '透ける色も選べるようにします。選ぶためのつまみとして `ColorSlider channel="alpha"` を中に置きます。',
    zh: '允许选择半透明的颜色。为此在里面放一个 `ColorSlider channel="alpha"`。',
  },
  'What it changes.': { ja: '変える値。', zh: '它改变的值。' },
  'Its name for screen readers, in place of the name of the channel.': {
    ja: '読み上げソフト用の名前。省くと、変える値の名前になります。',
    zh: '供屏幕阅读器使用的名称。省略时为该值的名称。',
  },
  'Another color was chosen. Called with it as `#rrggbb`, and with two more digits when it is not solid.':
    {
      ja: '別の色が選ばれました。`#rrggbb` の形で渡します。透けている色なら 2 桁増えます。',
      zh: '选择了另一种颜色。以 `#rrggbb` 的形式传入，半透明时多两位。',
    },
};
